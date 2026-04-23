<template>
  <div class="priority-chart">
    <div class="chart-header">
      <h3>{{ title }}</h3>
      <div class="chart-type-selector">
        <button
          v-for="type in availableChartTypes"
          :key="type"
          :class="['type-btn', chartType === type && 'active']"
          @click="$emit('update:chartType', type)"
        >
          {{ getChartTypeLabel(type) }}
        </button>
      </div>
    </div>
    <ECharts :option="chartOption" height="280px" />
  </div>
</template>

<script lang="ts">
import { defineComponent, computed, PropType } from "vue";
import ECharts from "./ECharts.vue";
import {
  PriorityDistribution,
  ChartType,
  getPriorityLabel
} from "@/services/statistics";

const chartTypeLabels: Record<ChartType, string> = {
  pie: "饼图",
  bar: "柱状图",
  line: "折线图",
  doughnut: "环形图"
};

const priorityColors: Record<string, string> = {
  低优先级: "#3b82f6",
  中优先级: "#f59e0b",
  高优先级: "#ef4444"
};

export default defineComponent({
  name: "PriorityChart",
  components: {
    ECharts
  },
  props: {
    priorityDistribution: {
      type: Array as PropType<PriorityDistribution[]>,
      required: true
    },
    chartType: {
      type: String as PropType<ChartType>,
      default: "pie"
    },
    title: {
      type: String,
      default: "优先级分布"
    },
    availableChartTypes: {
      type: Array as PropType<ChartType[]>,
      default: () => ["pie", "bar", "doughnut"]
    }
  },
  emits: ["update:chartType"],
  setup(props) {
    const getChartTypeLabel = (type: ChartType): string => {
      return chartTypeLabels[type] || type;
    };

    const chartOption = computed(() => {
      const labels = props.priorityDistribution.map(p =>
        getPriorityLabel(p.priority)
      );
      const values = props.priorityDistribution.map(p => p.count);
      const data = labels.map((name, index) => ({
        name,
        value: values[index],
        itemStyle: { color: priorityColors[name] }
      }));

      if (props.chartType === "bar") {
        return {
          tooltip: {
            trigger: "axis",
            axisPointer: {
              type: "shadow"
            }
          },
          xAxis: {
            type: "category",
            data: labels,
            axisLabel: {
              color: "#666"
            }
          },
          yAxis: {
            type: "value",
            axisLabel: {
              color: "#666"
            }
          },
          series: [
            {
              type: "bar",
              data: data.map(d => ({
                value: d.value,
                itemStyle: { color: priorityColors[d.name] }
              })),
              barWidth: "50%",
              label: {
                show: true,
                position: "top",
                formatter: "{c}"
              }
            }
          ]
        };
      }

      if (props.chartType === "doughnut") {
        return {
          tooltip: {
            trigger: "item",
            formatter: "{b}: {c} ({d}%)"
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
          trigger: "item",
          formatter: "{b}: {c} ({d}%)"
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

    return { chartOption, getChartTypeLabel };
  }
});
</script>

<style scoped lang="scss">
.priority-chart {
  background: #fff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);

  .chart-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;

    h3 {
      margin: 0;
      font-size: 18px;
      font-weight: 600;
      color: #333;
    }

    .chart-type-selector {
      display: flex;
      gap: 8px;

      .type-btn {
        padding: 4px 12px;
        font-size: 12px;
        border: 1px solid #ddd;
        border-radius: 4px;
        background: #fff;
        color: #666;
        cursor: pointer;
        transition: all 0.2s;

        &:hover {
          border-color: #3b82f6;
          color: #3b82f6;
        }

        &.active {
          background: #3b82f6;
          border-color: #3b82f6;
          color: #fff;
        }
      }
    }
  }
}
</style>
