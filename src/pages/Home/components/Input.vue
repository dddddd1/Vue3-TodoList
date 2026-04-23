<template>
  <form class="input-container" @submit.prevent="onSubmit">
    <input placeholder="记录点什么吧。" ref="input" v-focus />
    <div class="options">
      <div class="priority-select">
        <label>优先级：</label>
        <select v-model="selectedPriority">
          <option value="high">高</option>
          <option value="medium" selected>中</option>
          <option value="low">低</option>
        </select>
      </div>
      <div class="deadline-input">
        <label>截止时间：</label>
        <input type="datetime-local" v-model="deadlineStr" />
        <button type="button" class="clear-deadline" @click="clearDeadline">
          清除
        </button>
      </div>
    </div>
    <div :class="['recording', !loading && 'hide']">记录中...</div>
  </form>
</template>

<script lang="ts">
import { createTodo } from "@/api";
import { Priority } from "@/type";
import { useMutation } from "@/common/hooks";
import { defineComponent, ref, computed } from "vue";

export default defineComponent({
  name: "Input",
  emits: ["onCompleted"],
  setup(p: unknown, { emit }: { emit: (key: "onCompleted") => void }) {
    const input = ref<HTMLInputElement | null>(null);
    const selectedPriority = ref<Priority>("medium");
    const deadlineStr = ref<string>("");

    const deadline = computed<number | null>(() => {
      if (deadlineStr.value) {
        return new Date(deadlineStr.value).getTime();
      }
      return null;
    });

    const clearDeadline = () => {
      deadlineStr.value = "";
    };

    const [trigger, { loading }] = useMutation(createTodo, {
      onCompleted() {
        emit("onCompleted");
        if (input.value) {
          input.value.value = "";
        }
        selectedPriority.value = "medium";
        deadlineStr.value = "";
      }
    });

    const onSubmit = () => {
      if (input.value?.value && !loading.value) {
        trigger(input.value.value, selectedPriority.value, deadline.value);
      }
    };

    return {
      input,
      onSubmit,
      loading,
      selectedPriority,
      deadlineStr,
      deadline,
      clearDeadline
    };
  }
});
</script>

<style lang="scss" scoped>
.input-container {
  display: flex;
  justify-content: center;
  margin-bottom: 60px;
  position: relative;
  align-items: center;
  flex-direction: column;
}
input {
  width: 500px;
  outline: none;
  padding: 10px 12px;
  font-size: 16px;
  border-radius: 8px;
  border: 1px solid #ccc;
  color: #777;
  transition: all 200ms;

  &::placeholder {
    color: #bbb;
    font-weight: 300;
  }

  &:hover {
    border-color: #bbb;
  }

  &:focus {
    border-color: #777;
  }
}
.recording {
  width: 500px;
  margin: 4px 0 0 12px;
  font-size: 13px;
  color: #999;
  &.hide {
    visibility: hidden;
  }
}

.options {
  display: flex;
  gap: 20px;
  margin-top: 10px;
  align-items: center;
  flex-wrap: wrap;
  justify-content: center;
}

.priority-select,
.deadline-input {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 14px;
  color: #666;

  label {
    font-weight: 500;
  }

  select,
  input[type="datetime-local"] {
    padding: 5px 8px;
    border: 1px solid #ccc;
    border-radius: 4px;
    font-size: 14px;
    color: #666;
    outline: none;
    width: auto;

    &:focus {
      border-color: #777;
    }
  }
}

.clear-deadline {
  padding: 5px 10px;
  border: 1px solid #ccc;
  border-radius: 4px;
  background: #fff;
  color: #666;
  font-size: 13px;
  cursor: pointer;
  transition: all 200ms;

  &:hover {
    border-color: #999;
    color: #333;
  }
}

@media (max-width: 768px) {
  .input-container {
    margin-bottom: 40px;
  }

  input {
    width: 100%;
    max-width: 400px;
  }

  .recording {
    width: 100%;
    max-width: 400px;
    margin-left: 0;
    text-align: left;
  }

  .options {
    flex-direction: column;
    gap: 12px;
    align-items: stretch;
    width: 100%;
    max-width: 400px;
  }

  .priority-select,
  .deadline-input {
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
    width: 100%;

    label {
      flex-shrink: 0;
    }

    select,
    input[type="datetime-local"] {
      flex: 1;
      max-width: 200px;
    }
  }

  .deadline-input {
    flex-wrap: wrap;
    gap: 8px;
  }
}

@media (max-width: 480px) {
  .input-container {
    margin-bottom: 30px;
  }

  input {
    font-size: 14px;
    padding: 8px 10px;
  }

  .options {
    gap: 10px;
  }

  .priority-select,
  .deadline-input {
    font-size: 13px;

    select,
    input[type="datetime-local"] {
      font-size: 13px;
      padding: 4px 6px;
      max-width: 160px;
    }
  }

  .clear-deadline {
    font-size: 12px;
    padding: 4px 8px;
  }
}
</style>
