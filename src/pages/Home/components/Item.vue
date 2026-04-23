<template>
  <div
    :class="[
      'item',
      `priority-${item?.priority || 'medium'}`,
      isOverdue && 'overdue',
      isEditing && 'is-editing',
      (deleteTodoLoading ||
        deleteArchiveLoading ||
        isTodoDeleted ||
        isArchiveDeleted) &&
        'deleting',
      updateTodoLoading && 'editing',
      (backArchiveLoading || isBacked) && 'backing'
    ]"
  >
    <div class="left">
      <div class="priority-indicator" :class="`priority-${item?.priority}`">
        {{ priorityText }}
      </div>
      <div class="content-wrapper">
        <input
          class="edit-input"
          type="text"
          v-focus
          v-if="isEditing"
          :value="editTitle"
          ref="editInput"
          @input="editTitle = ($event.target as HTMLInputElement).value"
        />
        <div class="title" :title="item?.title" v-else>{{ item?.title }}</div>
        <div class="meta-info">
          <div class="create-time">
            创建时间：{{ new Date(item?.createTime || 0).toLocaleString() }}
          </div>
          <div class="deadline" v-if="item?.deadline">
            <span class="deadline-label">截止时间：</span>
            <span class="deadline-time">
              {{ new Date(item.deadline).toLocaleString() }}
            </span>
            <span class="countdown" :class="{ overdue: isOverdue }">
              {{ countdownText }}
            </span>
          </div>
        </div>
      </div>
    </div>
    <div class="right">
      <template v-if="isEditing && isTodo">
        <div class="edit-options">
          <div class="priority-edit">
            <label>优先级：</label>
            <select v-model="editPriority">
              <option value="high">高</option>
              <option value="medium">中</option>
              <option value="low">低</option>
            </select>
          </div>
          <div class="deadline-edit">
            <label>截止时间：</label>
            <input
              type="datetime-local"
              v-model="editDeadlineStr"
              :value="editDeadlineStr"
            />
            <button
              type="button"
              class="clear-deadline"
              @click="editDeadlineStr = ''"
            >
              清除
            </button>
          </div>
        </div>
        <div class="edit-actions">
          <span class="save" @click="onClickSave">保存</span>
          <span class="cancel" @click="onClickCancel">取消</span>
        </div>
      </template>
      <template v-else-if="isTodo">
        <span class="edit" title="编辑" @click="onClickEdit">编</span>
        <span class="delete" title="归档" @click="deleteTodo(item?.id)"
          >归</span
        >
      </template>
      <template v-else>
        <span class="back" title="回档" @click="backArchive(item?.id)">
          回
        </span>
        <span class="delete" title="删除" @click="deleteArchive(item?.id)">
          删
        </span>
      </template>
    </div>
    <div
      class="deleting-mask"
      v-if="
        deleteTodoLoading ||
          deleteArchiveLoading ||
          isTodoDeleted ||
          isArchiveDeleted
      "
    >
      <span class="inner-text">
        {{ isTodo ? "归档待办项中" : "删除待办项中" }}
      </span>
    </div>
    <div class="editing-mask" v-if="updateTodoLoading">
      <span class="inner-text"> 待办项更新中 </span>
    </div>
    <div class="backing-mask" v-if="backArchiveLoading || isBacked">
      <span class="inner-text"> 回档中 </span>
    </div>
  </div>
</template>

<script lang="ts">
import { useMutation } from "@/common/hooks";
import { TodoItem, Priority } from "@/type";
import {
  deleteTodo as deleteTodoApi,
  deleteArchive as deleteArchiveApi,
  updateTodo as updateTodoApi,
  backArchive as backArchiveApi
} from "@/api";
import {
  defineComponent,
  PropType,
  ref,
  computed,
  onMounted,
  onUnmounted,
  watch
} from "vue";

type Props = Readonly<
  {
    isTodo: boolean;
  } & {
    item?: TodoItem | undefined;
  }
>;

type Emit = (
  event:
    | "onTodoUpdated"
    | "onTodoDeleted"
    | "onArchiveDeleted"
    | "onBackArchive",
  ...args: unknown[]
) => void;

const formatCountdown = (ms: number): string => {
  if (ms <= 0) return "已逾期";

  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) {
    return `剩余 ${days} 天 ${hours % 24} 小时`;
  } else if (hours > 0) {
    return `剩余 ${hours} 小时 ${minutes % 60} 分钟`;
  } else if (minutes > 0) {
    return `剩余 ${minutes} 分钟`;
  } else {
    return `剩余 ${seconds} 秒`;
  }
};

const formatDateTimeLocal = (timestamp: number | null): string => {
  if (!timestamp) return "";
  const date = new Date(timestamp);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${year}-${month}-${day}T${hours}:${minutes}`;
};

const useTodoItem = (props: Props, { emit }: { emit: Emit }) => {
  const { item } = props;
  const isTodoDeleted = ref(false);
  const isEditing = ref(false);
  const editInput = ref<HTMLInputElement>();
  const editTitle = ref("");
  const editPriority = ref<Priority>("medium");
  const editDeadlineStr = ref("");
  const countdown = ref<number>(0);
  let countdownInterval: number | null = null;

  const isOverdue = computed(() => {
    return item?.deadline ? Date.now() > item.deadline : false;
  });

  const countdownText = computed(() => {
    if (!item?.deadline) return "";
    const remaining = item.deadline - Date.now();
    return formatCountdown(remaining);
  });

  const priorityText = computed(() => {
    switch (item?.priority) {
      case "high":
        return "高";
      case "medium":
        return "中";
      case "low":
        return "低";
      default:
        return "中";
    }
  });

  const [updateTodo, { loading: updateTodoLoading }] = useMutation(
    updateTodoApi
  );
  const [deleteTodo, { loading: deleteTodoLoading }] = useMutation(
    deleteTodoApi,
    {
      onCompleted: () => {
        isTodoDeleted.value = true;
        emit("onTodoDeleted");
      }
    }
  );

  const startCountdown = () => {
    if (countdownInterval) {
      clearInterval(countdownInterval);
    }
    countdownInterval = window.setInterval(() => {
      if (item?.deadline) {
        countdown.value = item.deadline - Date.now();
      }
    }, 1000);
  };

  const stopCountdown = () => {
    if (countdownInterval) {
      clearInterval(countdownInterval);
      countdownInterval = null;
    }
  };

  const onClickEdit = () => {
    isEditing.value = true;
    if (item) {
      editTitle.value = item.title;
      editPriority.value = item.priority;
      editDeadlineStr.value = formatDateTimeLocal(item.deadline);
    }
  };

  const onClickCancel = () => {
    isEditing.value = false;
    if (item) {
      editTitle.value = item.title;
      editPriority.value = item.priority;
      editDeadlineStr.value = formatDateTimeLocal(item.deadline);
    }
  };

  const onClickSave = () => {
    const newValue = editTitle.value;

    if (item && newValue) {
      const editDeadline = editDeadlineStr.value
        ? new Date(editDeadlineStr.value).getTime()
        : null;

      const hasChanges =
        item.title !== newValue ||
        item.priority !== editPriority.value ||
        item.deadline !== editDeadline;

      if (!hasChanges) {
        isEditing.value = false;
        return;
      }

      const updates: {
        title?: string;
        priority?: Priority;
        deadline?: number | null;
      } = {};

      if (item.title !== newValue) updates.title = newValue;
      if (item.priority !== editPriority.value)
        updates.priority = editPriority.value;
      if (item.deadline !== editDeadline) updates.deadline = editDeadline;

      updateTodo(item.id, updates);
      isEditing.value = false;

      if (updates.title) item.title = updates.title;
      if (updates.priority) item.priority = updates.priority;
      if (updates.deadline !== undefined) item.deadline = updates.deadline;
    } else {
      console.error("异常错误");
      alert("待办项标题不可为空");
    }
  };

  onMounted(() => {
    if (item?.deadline) {
      startCountdown();
    }
  });

  onUnmounted(() => {
    stopCountdown();
  });

  watch(
    () => item?.deadline,
    () => {
      if (item?.deadline) {
        startCountdown();
      } else {
        stopCountdown();
      }
    }
  );

  return {
    isTodoDeleted,
    isEditing,
    updateTodo,
    updateTodoLoading,
    deleteTodo,
    deleteTodoLoading,
    editInput,
    editTitle,
    editPriority,
    editDeadlineStr,
    onClickEdit,
    onClickSave,
    onClickCancel,
    isOverdue,
    countdownText,
    priorityText
  };
};

const useArchive = (props: Props, { emit }: { emit: Emit }) => {
  const isBacked = ref(false);
  const isArchiveDeleted = ref(false);

  const [backArchive, { loading: backArchiveLoading }] = useMutation(
    backArchiveApi,
    {
      onCompleted: () => {
        isBacked.value = true;
        emit("onBackArchive");
      }
    }
  );
  const [deleteArchive, { loading: deleteArchiveLoading }] = useMutation(
    deleteArchiveApi,
    {
      onCompleted: () => {
        isArchiveDeleted.value = true;
        emit("onArchiveDeleted");
      }
    }
  );

  return {
    isBacked,
    isArchiveDeleted,
    deleteArchive,
    deleteArchiveLoading,
    backArchive,
    backArchiveLoading
  };
};

export default defineComponent({
  props: {
    item: {
      type: Object as PropType<TodoItem>,
      require: true
    },
    isTodo: {
      type: Boolean,
      default: true
    }
  },
  emits: [
    "onTodoUpdated",
    "onTodoDeleted",
    "onArchiveDeleted",
    "onBackArchive"
  ],
  setup(props, ctx) {
    const todoResult = useTodoItem(props, ctx);
    const archiveResult = useArchive(props, ctx);

    return {
      ...todoResult,
      ...archiveResult
    };
  }
});
</script>

<style scoped lang="scss">
.item {
  padding: 8px 12px;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  position: relative;
  border-left: 4px solid transparent;
  transition: all 200ms;

  &:not(.deleting):not(.editing):not(.backing):hover {
    background: #dbdefd;
  }

  &.priority-high {
    border-left-color: #ff4d4f;
    background: rgba(255, 77, 79, 0.05);
  }

  &.priority-medium {
    border-left-color: #faad14;
    background: rgba(250, 173, 20, 0.03);
  }

  &.priority-low {
    border-left-color: #52c41a;
    background: rgba(82, 196, 26, 0.03);
  }

  &.overdue {
    background: rgba(255, 77, 79, 0.1) !important;
    border-left-color: #ff4d4f;

    .countdown {
      color: #ff4d4f;
      font-weight: 600;
      animation: pulse 1s infinite;
    }
  }

  .left {
    flex: 1;
    overflow: hidden;
    margin-right: 12px;
    display: flex;
    align-items: flex-start;
    gap: 10px;

    .priority-indicator {
      flex-shrink: 0;
      padding: 2px 8px;
      border-radius: 4px;
      font-size: 12px;
      font-weight: 600;
      margin-top: 2px;

      &.priority-high {
        background: #ff4d4f;
        color: white;
      }

      &.priority-medium {
        background: #faad14;
        color: white;
      }

      &.priority-low {
        background: #52c41a;
        color: white;
      }
    }

    .content-wrapper {
      flex: 1;
      overflow: hidden;

      .title {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 14px;
        font-weight: 600;
        color: #333;
        line-height: 24px;
      }

      .meta-info {
        margin-top: 4px;
        display: flex;
        flex-direction: column;
        gap: 2px;

        .create-time {
          font-size: 12px;
          color: #aaa;
          font-weight: 300;
        }

        .deadline {
          font-size: 12px;
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 4px;

          .deadline-label {
            color: #999;
          }

          .deadline-time {
            color: #666;
          }

          .countdown {
            color: #1890ff;
            font-weight: 500;
          }
        }
      }
    }

    .edit-input {
      width: 100%;
      height: 24px;
      font-size: 13px;
      border: 1px solid rgba(blue, 0.6);
      border-radius: 4px;
      padding: 0 6px;
      outline: none;
    }
  }

  .right {
    font-size: 12px;
    color: #999;
    font-weight: 300;
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 8px;

    .edit-options {
      display: flex;
      flex-direction: column;
      gap: 8px;
      width: 100%;

      .priority-edit,
      .deadline-edit {
        display: flex;
        align-items: center;
        gap: 5px;
        font-size: 12px;

        label {
          font-weight: 500;
          color: #666;
          white-space: nowrap;
        }

        select,
        input[type="datetime-local"] {
          padding: 4px 6px;
          border: 1px solid #ccc;
          border-radius: 4px;
          font-size: 12px;
          color: #666;
          outline: none;
          flex: 1;
          min-width: 150px;

          &:focus {
            border-color: #777;
          }
        }

        .clear-deadline {
          padding: 4px 8px;
          border: 1px solid #ccc;
          border-radius: 4px;
          background: #fff;
          color: #666;
          font-size: 11px;
          cursor: pointer;
          transition: all 200ms;
          white-space: nowrap;

          &:hover {
            border-color: #999;
            color: #333;
          }
        }
      }
    }

    .edit-actions {
      display: flex;
      gap: 4px;
      justify-content: flex-end;
    }

    .edit,
    .delete,
    .save,
    .cancel,
    .back {
      display: inline-flex;
      justify-content: center;
      align-items: center;
      width: 24px;
      height: 24px;
      border: 1px solid #ccc;
      border-radius: 50%;
      cursor: pointer;
    }
    .edit,
    .back {
      margin-right: 4px;
      &:hover {
        border-color: blue;
        color: blue;
      }
    }
    .delete,
    .cancel {
      &:hover {
        border-color: red;
        color: red;
      }
    }

    .save,
    .cancel {
      border-radius: 4px;
      width: auto;
      padding: 0 6px;
    }
    .save {
      margin-right: 4px;
      border-color: blue;
      color: blue;
      &:hover {
        background: blue;
        color: white;
        font-weight: 600;
      }
    }
  }

  .deleting-mask,
  .editing-mask,
  .backing-mask {
    position: absolute;
    left: 0;
    top: 0;
    right: 0;
    bottom: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 14px;

    .inner-text {
      &:after {
        position: absolute;
        content: "";
        animation: loading 150ms infinite alternate-reverse;
      }
    }
  }
  .deleting-mask {
    background: rgba(red, 0.3);
    color: #b30000;
  }
  .editing-mask,
  .backing-mask {
    background: rgba(blue, 0.3);
    color: blue;
  }
}

.item.is-editing {
  flex-direction: column;
  gap: 12px;

  .left {
    margin-right: 0;
    width: 100%;
  }

  .right {
    width: 100%;
    align-items: flex-start;

    .edit-options {
      flex-direction: row;
      flex-wrap: wrap;
      gap: 12px;

      .priority-edit,
      .deadline-edit {
        flex: 1;
        min-width: 280px;
      }
    }

    .edit-actions {
      width: 100%;
    }
  }
}

@keyframes pulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.6;
  }
}

@media (max-width: 768px) {
  .item {
    padding: 10px 8px;
    flex-direction: column;
    gap: 10px;

    .left {
      margin-right: 0;
      width: 100%;

      .content-wrapper {
        .title {
          font-size: 13px;
          line-height: 20px;
        }

        .meta-info {
          .create-time,
          .deadline {
            font-size: 11px;
          }
        }
      }
    }

    .right {
      width: 100%;
      align-items: flex-start;
      gap: 6px;

      .edit-options {
        width: 100%;
        gap: 6px;

        .priority-edit,
        .deadline-edit {
          flex-wrap: wrap;
          width: 100%;
          gap: 6px;

          select,
          input[type="datetime-local"] {
            min-width: auto;
            flex: 1;
          }
        }

        .deadline-edit {
          .clear-deadline {
            margin-left: auto;
          }
        }
      }

      .edit-actions {
        width: 100%;
        justify-content: flex-end;
      }
    }
  }
}

@media (max-width: 480px) {
  .item {
    padding: 8px 6px;
    gap: 8px;

    .left {
      gap: 6px;

      .priority-indicator {
        font-size: 10px;
        padding: 1px 6px;
        margin-top: 0;
      }

      .content-wrapper {
        .title {
          font-size: 12px;
          line-height: 18px;
        }

        .meta-info {
          margin-top: 2px;
          gap: 1px;

          .create-time,
          .deadline {
            font-size: 10px;
          }

          .deadline {
            gap: 2px;
          }
        }
      }

      .edit-input {
        font-size: 12px;
        height: 20px;
      }
    }

    .right {
      gap: 4px;

      .edit-options {
        gap: 4px;

        .priority-edit,
        .deadline-edit {
          font-size: 11px;
          gap: 4px;

          label {
            font-size: 11px;
          }

          select,
          input[type="datetime-local"] {
            font-size: 11px;
            padding: 3px 4px;
          }

          .clear-deadline {
            font-size: 10px;
            padding: 3px 6px;
          }
        }
      }

      .edit,
      .delete,
      .save,
      .cancel,
      .back {
        width: 22px;
        height: 22px;
        font-size: 11px;
      }

      .save,
      .cancel {
        padding: 0 5px;
      }
    }
  }
}
</style>
