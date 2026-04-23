<template>
  <div ref="chartRef" :style="{ width, height }"></div>
</template>

<script lang="ts">
import * as echarts from "echarts";
import { defineComponent, ref, onMounted, onUnmounted, watch, Ref } from "vue";

export default defineComponent({
  name: "ECharts",
  props: {
    option: {
      type: Object as () => echarts.EChartsOption,
      required: true
    },
    width: {
      type: String,
      default: "100%"
    },
    height: {
      type: String,
      default: "300px"
    }
  },
  setup(props) {
    const chartRef = ref<HTMLDivElement | null>(null);
    let chartInstance: echarts.ECharts | null = null;

    const initChart = () => {
      if (chartRef.value) {
        chartInstance = echarts.init(chartRef.value);
        chartInstance.setOption(props.option);
      }
    };

    const resizeChart = () => {
      chartInstance?.resize();
    };

    watch(
      () => props.option,
      newOption => {
        chartInstance?.setOption(newOption);
      },
      { deep: true }
    );

    onMounted(() => {
      initChart();
      window.addEventListener("resize", resizeChart);
    });

    onUnmounted(() => {
      window.removeEventListener("resize", resizeChart);
      chartInstance?.dispose();
    });

    return { chartRef };
  }
});
</script>
