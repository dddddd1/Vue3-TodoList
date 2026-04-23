<template>
  <div class="custom-report">
    <div class="report-header">
      <h3>自定义报表</h3>
      <div class="controls">
        <div class="control-group">
          <label>数据类型:</label>
          <select v-model="selectedDataCategory" class="control-select">
            <option
              v-for="cat in dataCategories"
              :key="cat.value"
              :value="cat.value"
            >
              {{ cat.label }}
            </option>
          </select>
        </div>
        <div class="control-group">
          <label>图表类型:</label>
          <select v-model="selectedChartType" class="control-select">
            <option
              v-for="type in availableChartTypes"
              :key="type.value"
              :value="type.value"
            >
              {{ type.label }}
            </option>
          </select>
        </div>
        <button class="add-btn" @click="addChart">
          + 添加图表
        </button>
      </div>
    </div>

    <div class="report-charts" v-if="charts.length > 0">
      <div v-for="(chart, index) in charts" :key="index" class="chart-card">
        <div class="chart-card-header">
          <span class="chart-title">{{ getChartTitle(chart) }}</span>
          <button class="remove-btn" @click="removeChart(index)">
            ×
          </button>
        </div>
        <div class="chart-content">
          <CompletionChart
            v-if="chart.dataCategory === 'completion'"
            :completion-rate="statistics.completionRate"
            :chart-type="chart.chartType"
            :title="''"
          />
          <PriorityChart
            v-else-if="chart.dataCategory === 'priority'"
            :priority-distribution="statistics.priorityDistribution"
            :chart-type="chart.chartType"
            :title="''"
            v-model:chart-type="chart.chartType"
          />
          <TimeChart
            v-else-if="chart.dataCategory === 'time'"
            :time-statistics="statistics.timeStatistics"
            :chart-type="chart.chartType"
            :title="''"
            v-model:chart-type="chart.chartType"
          />
        </div>
      </div>
    </div>

    <div class="empty-state" v-else>
      <p>请选择数据类型和图表类型，然后点击"添加图表"按钮</p>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, PropType } from "vue";
import CompletionChart from "./CompletionChart.vue";
import PriorityChart from "./PriorityChart.vue";
import TimeChart from "./TimeChart.vue";
import { TaskStatistics, ChartType, DataCategory } from "@/services/statistics";

interface ChartConfig {
  dataCategory: DataCategory;
  chartType: ChartType;
}

const dataCategories = [
  { value: "completion" as DataCategory, label: "任务完成率" },
  { value: "priority" as DataCategory, label: "优先级分布" },
  { value: "time" as DataCategory, label: "时间统计" }
];

const chartTypes = [
  { value: "pie" as ChartType, label: "饼图" },
  { value: "doughnut" as ChartType, label: "环形图" },
  { value: "bar" as ChartType, label: "柱状图" },
  { value: "line" as ChartType, label: "折线图" }
];

const chartTypeAvailability: Record<DataCategory, ChartType[]> = {
  completion: ["pie", "doughnut"],
  priority: ["pie", "bar", "doughnut"],
  time: ["line", "bar"]
};

export default defineComponent({
  name: "CustomReport",
  components: {
    CompletionChart,
    PriorityChart,
    TimeChart
  },
  props: {
    statistics: {
      type: Object as PropType<TaskStatistics>,
      required: true
    }
  },
  setup(props) {
    const selectedDataCategory = ref<DataCategory>("completion");
    const selectedChartType = ref<ChartType>("pie");
    const charts = ref<ChartConfig[]>([]);

    const availableChartTypes = chartTypes.filter(type =>
      chartTypeAvailability[selectedDataCategory.value].includes(type.value)
    );

    const getChartTitle = (chart: ChartConfig): string => {
      const category = dataCategories.find(c => c.value === chart.dataCategory);
      const type = chartTypes.find(t => t.value === chart.chartType);
      return `${category?.label || chart.dataCategory} - ${type?.label ||
        chart.chartType}`;
    };

    const addChart = () => {
      charts.value.push({
        dataCategory: selectedDataCategory.value,
        chartType: selectedChartType.value
      });
    };

    const removeChart = (index: number) => {
      charts.value.splice(index, 1);
    };

    return {
      selectedDataCategory,
      selectedChartType,
      charts,
      dataCategories,
      chartTypes,
      availableChartTypes,
      getChartTitle,
      addChart,
      removeChart
    };
  }
});
</script>

<style scoped lang="scss">
.custom-report {
  background: #fff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);

  .report-header {
    margin-bottom: 20px;

    h3 {
      margin: 0 0 16px 0;
      font-size: 18px;
      font-weight: 600;
      color: #333;
    }

    .controls {
      display: flex;
      align-items: center;
      gap: 16px;
      flex-wrap: wrap;

      .control-group {
        display: flex;
        align-items: center;
        gap: 8px;

        label {
          font-size: 14px;
          color: #666;
          white-space: nowrap;
        }

        .control-select {
          padding: 8px 12px;
          font-size: 14px;
          border: 1px solid #ddd;
          border-radius: 6px;
          background: #fff;
          color: #333;
          outline: none;
          cursor: pointer;
          min-width: 120px;
          transition: border-color 0.2s;

          &:hover {
            border-color: #8b5cf6;
          }

          &:focus {
            border-color: #8b5cf6;
            box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.1);
          }
        }
      }

      .add-btn {
        padding: 8px 20px;
        font-size: 14px;
        font-weight: 500;
        border: none;
        border-radius: 6px;
        background: #8b5cf6;
        color: #fff;
        cursor: pointer;
        transition: all 0.2s;

        &:hover {
          background: #7c3aed;
          transform: translateY(-1px);
        }

        &:active {
          transform: translateY(0);
        }
      }
    }
  }

  .report-charts {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
    gap: 20px;

    .chart-card {
      border: 1px solid #eee;
      border-radius: 8px;
      overflow: hidden;

      .chart-card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 12px 16px;
        background: #f8fafc;
        border-bottom: 1px solid #eee;

        .chart-title {
          font-size: 14px;
          font-weight: 500;
          color: #333;
        }

        .remove-btn {
          width: 24px;
          height: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: none;
          border-radius: 4px;
          background: transparent;
          color: #999;
          font-size: 18px;
          cursor: pointer;
          transition: all 0.2s;

          &:hover {
            background: #fee2e2;
            color: #ef4444;
          }
        }
      }

      .chart-content {
        padding: 0;

        :deep(.completion-chart),
        :deep(.priority-chart),
        :deep(.time-chart) {
          box-shadow: none;
          border-radius: 0;
          padding: 16px;
        }
      }
    }
  }

  .empty-state {
    text-align: center;
    padding: 40px;
    color: #999;
    font-size: 14px;
    background: #f8fafc;
    border-radius: 8px;
    border: 2px dashed #ddd;

    p {
      margin: 0;
    }
  }
}
</style>
