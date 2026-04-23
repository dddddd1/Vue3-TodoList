<template>
  <div class="time-chart">
    <div class="chart-header">
      <h3>{{ title }}</h3>
      <div class="controls">
        <div class="time-period-selector">
          <button
            v-for="period in timePeriods"
            :key="period.value"
            :class="['period-btn', selectedPeriod === period.value && 'active']"
            @click="selectedPeriod = period.value"
          >
            {{ period.label }}
          </button>
        </div>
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
    </div>
    <ECharts :option="chartOption" height="280px" />
  </div>
</template>

<script lang="ts">
import { defineComponent, computed, ref, PropType } from "vue";
import ECharts from "./ECharts.vue";
import { TimeStatistics, ChartType } from "@/services/statistics";

const chartTypeLabels: Record<ChartType, string> = {
  pie: "饼图",
  bar: "柱状图",
  line: "折线图",
  doughnut: "环形图"
};

const timePeriods = [
  { value: "day", label: "按天" },
  { value: "week", label: "按周" },
  { value: "month", label: "按月" }
] as const;

type TimePeriod = typeof timePeriods[number]["value"];

export default defineComponent({
  name: "TimeChart",
  components: {
    ECharts
  },
  props: {
    timeStatistics: {
      type: Object as PropType<{
        byDay: TimeStatistics[];
        byWeek: TimeStatistics[];
        byMonth: TimeStatistics[];
      }>,
      required: true
    },
    chartType: {
      type: String as PropType<ChartType>,
      default: "line"
    },
    title: {
      type: String,
      default: "任务时间统计"
    },
    availableChartTypes: {
      type: Array as PropType<ChartType[]>,
      default: () => ["line", "bar"]
    }
  },
  emits: ["update:chartType"],
  setup(props) {
    const selectedPeriod = ref<TimePeriod>("day");

    const getChartTypeLabel = (type: ChartType): string => {
      return chartTypeLabels[type] || type;
    };

    const currentData = computed(() => {
      switch (selectedPeriod.value) {
        case "day":
          return props.timeStatistics.byDay;
        case "week":
          return props.timeStatistics.byWeek;
        case "month":
          return props.timeStatistics.byMonth;
        default:
          return props.timeStatistics.byDay;
      }
    });

    const chartOption = computed(() => {
      const labels = currentData.value.map(d => d.period);
      const values = currentData.value.map(d => d.count);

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
              color: "#666",
              rotate: labels.length > 5 ? 30 : 0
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
              data: values,
              barWidth: "50%",
              itemStyle: {
                color: "#8b5cf6",
                borderRadius: [4, 4, 0, 0]
              },
              label: {
                show: true,
                position: "top",
                formatter: "{c}"
              }
            }
          ]
        };
      }

      return {
        tooltip: {
          trigger: "axis"
        },
        xAxis: {
          type: "category",
          data: labels,
          axisLabel: {
            color: "#666",
            rotate: labels.length > 5 ? 30 : 0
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
            type: "line",
            data: values,
            smooth: true,
            lineStyle: {
              color: "#8b5cf6",
              width: 2
            },
            itemStyle: {
              color: "#8b5cf6"
            },
            areaStyle: {
              color: {
                type: "linear",
                x: 0,
                y: 0,
                x2: 0,
                y2: 1,
                colorStops: [
                  {
                    offset: 0,
                    color: "rgba(139, 92, 246, 0.3)"
                  },
                  {
                    offset: 1,
                    color: "rgba(139, 92, 246, 0.05)"
                  }
                ]
              }
            },
            label: {
              show: true,
              position: "top",
              formatter: "{c}"
            }
          }
        ]
      };
    });

    return {
      selectedPeriod,
      timePeriods,
      currentData,
      chartOption,
      getChartTypeLabel
    };
  }
});
</script>

<style scoped lang="scss">
.time-chart {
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

    .controls {
      display: flex;
      justify-content: space-between;
      align-items: center;

      .time-period-selector,
      .chart-type-selector {
        display: flex;
        gap: 8px;

        .period-btn,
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
    }
  }
}
</style>
