<template>
  <div class="completion-chart">
    <div class="chart-header">
      <h3>{{ title }}</h3>
      <div class="stats-summary">
        <span class="stat-item">
          <span class="stat-label">总计:</span>
          <span class="stat-value">{{ completionRate.total }}</span>
        </span>
        <span class="stat-item">
          <span class="stat-label">已完成:</span>
          <span class="stat-value completed">{{
            completionRate.completed
          }}</span>
        </span>
        <span class="stat-item">
          <span class="stat-label">进行中:</span>
          <span class="stat-value pending">{{ completionRate.pending }}</span>
        </span>
      </div>
    </div>
    <ECharts :option="chartOption" height="280px" />
    <div class="completion-rate">
      完成率:
      <span class="rate-value"
        >{{ completionRate.completionRate.toFixed(1) }}%</span
      >
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, computed, PropType } from "vue";
import ECharts from "./ECharts.vue";
import { CompletionRate, ChartType } from "@/services/statistics";

export default defineComponent({
  name: "CompletionChart",
  components: {
    ECharts
  },
  props: {
    completionRate: {
      type: Object as PropType<CompletionRate>,
      required: true
    },
    chartType: {
      type: String as PropType<ChartType>,
      default: "pie"
    },
    title: {
      type: String,
      default: "任务完成率"
    }
  },
  setup(props) {
    const chartOption = computed(() => {
      const data = [
        {
          value: props.completionRate.pending,
          name: "进行中",
          itemStyle: { color: "#3b82f6" }
        },
        {
          value: props.completionRate.completed,
          name: "已完成",
          itemStyle: { color: "#10b981" }
        }
      ];

      if (props.chartType === "doughnut") {
        return {
          tooltip: {
            trigger: "item"
          },
          legend: {
            orient: "vertical",
            left: "left"
          },
          series: [
            {
              type: "pie",
              radius: ["40%", "70%"],
              data,
              emphasis: {
                itemStyle: {
                  shadowBlur: 10,
                  shadowOffsetX: 0,
                  shadowColor: "rgba(0, 0, 0, 0.5)"
                }
              },
              label: {
                show: true,
                formatter: "{b}: {c} ({d}%)"
              }
            }
          ]
        };
      }

      return {
        tooltip: {
          trigger: "item"
        },
        legend: {
          orient: "vertical",
          left: "left"
        },
        series: [
          {
            type: "pie",
            radius: "70%",
            data,
            emphasis: {
              itemStyle: {
                shadowBlur: 10,
                shadowOffsetX: 0,
                shadowColor: "rgba(0, 0, 0, 0.5)"
              }
            },
            label: {
              show: true,
              formatter: "{b}: {c} ({d}%)"
            }
          }
        ]
      };
    });

    return { chartOption };
  }
});
</script>

<style scoped lang="scss">
.completion-chart {
  background: #fff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);

  .chart-header {
    margin-bottom: 16px;

    h3 {
      margin: 0 0 12px 0;
      font-size: 18px;
      font-weight: 600;
      color: #333;
    }

    .stats-summary {
      display: flex;
      gap: 20px;
      font-size: 14px;

      .stat-item {
        display: flex;
        align-items: center;
        gap: 4px;

        .stat-label {
          color: #666;
        }

        .stat-value {
          font-weight: 600;
          color: #333;

          &.completed {
            color: #10b981;
          }

          &.pending {
            color: #3b82f6;
          }
        }
      }
    }
  }

  .completion-rate {
    margin-top: 12px;
    text-align: center;
    font-size: 16px;
    color: #666;

    .rate-value {
      font-weight: 700;
      color: #10b981;
      font-size: 20px;
    }
  }
}
</style>
