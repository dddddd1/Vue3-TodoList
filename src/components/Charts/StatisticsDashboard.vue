<template>
  <div class="statistics-dashboard">
    <div class="stats-cards">
      <div class="stat-card total">
        <div class="card-icon">📋</div>
        <div class="card-content">
          <div class="card-value">{{ statistics.completionRate.total }}</div>
          <div class="card-label">总任务数</div>
        </div>
      </div>
      <div class="stat-card completed">
        <div class="card-icon">✅</div>
        <div class="card-content">
          <div class="card-value">
            {{ statistics.completionRate.completed }}
          </div>
          <div class="card-label">已完成</div>
        </div>
      </div>
      <div class="stat-card pending">
        <div class="card-icon">⏳</div>
        <div class="card-content">
          <div class="card-value">{{ statistics.completionRate.pending }}</div>
          <div class="card-label">进行中</div>
        </div>
      </div>
      <div class="stat-card rate">
        <div class="card-icon">📊</div>
        <div class="card-content">
          <div class="card-value">
            {{ statistics.completionRate.completionRate.toFixed(1) }}%
          </div>
          <div class="card-label">完成率</div>
        </div>
      </div>
    </div>

    <div class="charts-grid" v-if="showCharts">
      <CompletionChart :completion-rate="statistics.completionRate" />
      <PriorityChart
        :priority-distribution="statistics.priorityDistribution"
        v-model:chart-type="priorityChartType"
      />
      <TimeChart
        :time-statistics="statistics.timeStatistics"
        v-model:chart-type="timeChartType"
      />
    </div>

    <div v-if="showCustomReport" class="custom-report-section">
      <CustomReport :statistics="statistics" />
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType, ref, computed } from "vue";
import CompletionChart from "./CompletionChart.vue";
import PriorityChart from "./PriorityChart.vue";
import TimeChart from "./TimeChart.vue";
import CustomReport from "./CustomReport.vue";
import { TaskStatistics, ChartType } from "@/services/statistics";

export default defineComponent({
  name: "StatisticsDashboard",
  components: {
    CompletionChart,
    PriorityChart,
    TimeChart,
    CustomReport
  },
  props: {
    statistics: {
      type: Object as PropType<TaskStatistics>,
      required: true
    },
    showCharts: {
      type: Boolean,
      default: true
    },
    showCustomReport: {
      type: Boolean,
      default: true
    }
  },
  setup() {
    const priorityChartType = ref<ChartType>("pie");
    const timeChartType = ref<ChartType>("line");

    return {
      priorityChartType,
      timeChartType
    };
  }
});
</script>

<style scoped lang="scss">
.statistics-dashboard {
  margin-top: 30px;

  .stats-cards {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 16px;
    margin-bottom: 24px;

    .stat-card {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 20px;
      background: #fff;
      border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
      transition: transform 0.2s, box-shadow 0.2s;

      &:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
      }

      .card-icon {
        font-size: 32px;
      }

      .card-content {
        display: flex;
        flex-direction: column;

        .card-value {
          font-size: 28px;
          font-weight: 700;
          line-height: 1.2;
        }

        .card-label {
          font-size: 14px;
          color: #666;
          margin-top: 4px;
        }
      }

      &.total .card-value {
        color: #6366f1;
      }

      &.completed .card-value {
        color: #10b981;
      }

      &.pending .card-value {
        color: #3b82f6;
      }

      &.rate .card-value {
        color: #f59e0b;
      }
    }
  }

  .charts-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
    gap: 20px;
    margin-bottom: 24px;
  }

  .custom-report-section {
    margin-top: 20px;
  }
}
</style>
