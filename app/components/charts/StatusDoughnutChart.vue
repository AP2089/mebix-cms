<script setup lang="ts">
import {
  ArcElement,
  Chart as ChartJS,
  Legend,
  Tooltip,
  type ChartData,
  type ChartOptions,
} from 'chart.js'
import { Doughnut } from 'vue-chartjs'

ChartJS.register(ArcElement, Tooltip, Legend)

defineProps<{
  data: ChartData<'doughnut'>
}>()

const options: ChartOptions<'doughnut'> = {
  responsive: true,
  maintainAspectRatio: false,
  cutout: '62%',
  plugins: {
    legend: {
      position: 'bottom',
      labels: { boxWidth: 10, boxHeight: 10, usePointStyle: true, font: { family: 'Figtree', size: 12 } },
    },
    tooltip: {
      backgroundColor: '#12161c',
      titleFont: { family: 'Figtree' },
      bodyFont: { family: 'Figtree' },
    },
  },
}
</script>

<template>
  <div class="h-64 w-full">
    <Doughnut :data="data" :options="options" />
  </div>
</template>
