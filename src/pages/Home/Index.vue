<template>
  <div class="home-page">
    <div class="hello-title">Hello TodoList</div>
    <div class="description">
      Todo. Todo. Todo. Todo. Todo. Todo. Todo..........
    </div>
    <Input @onCompleted="refetch" />

    <div class="toggle-section" v-if="!loading">
      <button
        :class="['toggle-btn', showStatistics && 'active']"
        @click="showStatistics = !showStatistics"
      >
        {{ showStatistics ? "📊 隐藏统计" : "📊 显示统计" }}
      </button>
    </div>

    <StatisticsDashboard
      v-if="showStatistics && !loading"
      :statistics="statistics"
    />

    <div class="content">
      <div class="loading" v-if="loading">
        <span class="loading-inner-text"> Loading </span>
      </div>
      <template v-else>
        <section class="left">
          <div class="section-title">
            <span>任务 🚗</span>
            <span v-if="todo.length" class="total">
              Total: {{ todo.length }}
            </span>
          </div>
          <div :class="['list', !todo.length && 'is-empty']">
            <template v-if="todo.length">
              <Item
                v-for="i in todo"
                :key="i.id"
                :item="i"
                @onTodoDeleted="createArchive(i)"
              />
            </template>
            <div v-else>Empty.</div>
          </div>
        </section>
        <section class="right">
          <div class="section-title">
            <span> 归档 👋 </span>
            <span v-if="archive.length" class="total">
              Total: {{ archive.length }}
            </span>
          </div>
          <div :class="['list', !archive.length && 'is-empty']">
            <template v-if="archive.length">
              <Item
                v-for="i in archive"
                :key="i.id"
                :item="i"
                :isTodo="false"
                @onArchiveDeleted="refetch"
                @onBackArchive="refetch"
              />
            </template>
            <div v-else>Empty.</div>
          </div>
        </section>
      </template>
    </div>
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, ref } from "vue";
import Input from "./components/Input.vue";
import Item from "./components/Item.vue";
import StatisticsDashboard from "@/components/Charts/StatisticsDashboard.vue";
import { useMutation, useQuery } from "@/common/hooks";
import { createArchive as createArchiveApi, getTodo } from "@/api";
import { calculateAllStatistics } from "@/services/statistics";

export default defineComponent({
  name: "Home",
  components: {
    Input,
    Item,
    StatisticsDashboard
  },
  setup() {
    const { data, loading, refetch } = useQuery(getTodo);
    const [createArchive] = useMutation(createArchiveApi, {
      onCompleted: refetch
    });
    const todo = computed(() => data.value?.todo || []);
    const archive = computed(() => data.value?.archive || []);
    const showStatistics = ref(true);

    const statistics = computed(() => {
      return calculateAllStatistics(todo.value, archive.value);
    });

    return {
      todo,
      archive,
      loading,
      refetch,
      createArchive,
      showStatistics,
      statistics
    };
  }
});
</script>

<style scoped lang="scss">
.home-page {
  max-width: 900px;
  margin: 0 auto;
  padding: 28px 40px;
  height: 100%;
  display: flex;
  flex-direction: column;

  .hello-title {
    font-size: 40px;
    font-weight: 300;
  }
  .description {
    font-size: 18px;
    font-weight: 300;
    color: #aaa;
    margin-bottom: 50px;
  }
  .toggle-section {
    margin-bottom: 20px;
    display: flex;
    justify-content: center;

    .toggle-btn {
      padding: 10px 24px;
      font-size: 14px;
      font-weight: 500;
      border: 1px solid #ddd;
      border-radius: 8px;
      background: #fff;
      color: #666;
      cursor: pointer;
      transition: all 0.2s;

      &:hover {
        border-color: #8b5cf6;
        color: #8b5cf6;
      }

      &.active {
        background: #8b5cf6;
        border-color: #8b5cf6;
        color: #fff;
      }
    }
  }
  .content {
    display: flex;
    flex: 1;
    overflow: hidden;

    .loading {
      font-size: 24px;
      font-weight: 300;
      width: 100%;
      color: #aaa;
      display: flex;
      align-items: center;
      justify-content: center;

      .loading-inner-text {
        &:after {
          position: absolute;
          content: "";
          animation: loading 600ms infinite;
        }
      }
    }

    .left,
    .right {
      width: calc(50% - 20px);
      /* flex-basis: 50%; */
      display: flex;
      flex-direction: column;
    }
    .left {
      margin-right: 40px;
    }

    .section-title {
      font-size: 18px;
      font-weight: bold;
      margin-bottom: 16px;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;

      .total {
        font-size: 13px;
        color: #aaa;
        font-weight: 300;
      }
    }
    .list {
      flex: 1;
      border: 1px solid #ccc;
      border-radius: 8px;
      padding: 4px 0;
      overflow-y: auto;

      &.is-empty {
        display: flex;
        align-items: center;
        justify-content: center;
        color: #aaa;
        font-size: 20px;
      }

      &:hover {
        border-color: steelblue;
      }
    }
  }
}
</style>
