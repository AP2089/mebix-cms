<script setup lang="ts">
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  LinearScale,
  Tooltip,
  type ChartData,
  type ChartOptions,
} from 'chart.js'
import { Bar } from 'vue-chartjs'

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip)

defineProps<{
  data: ChartData<'bar'>
}>()

const options: ChartOptions<'bar'> = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: '#12161c',
      titleFont: { family: 'Figtree' },
      bodyFont: { family: 'Figtree' },
    },
  },
  scales: {
    x: {
      grid: { display: false },
      ticks: { font: { family: 'Figtree', size: 11 }, color: '#6b7280' },
    },
    y: {
      beginAtZero: true,
      grid: { color: '#d5d8dc55' },
      ticks: { font: { family: 'Figtree', size: 11 }, color: '#6b7280', precision: 0 },
    },
  },
}
</script>

<template>
  <div class="h-64 w-full">
    <Bar :data="data" :options="options" />
  </div>
</template>
