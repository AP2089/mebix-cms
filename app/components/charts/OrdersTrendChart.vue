<script setup lang="ts">
import {
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
  type ChartData,
  type ChartOptions,
} from 'chart.js'
import { Line } from 'vue-chartjs'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler)

defineProps<{
  data: ChartData<'line'>
}>()

const options: ChartOptions<'line'> = {
  responsive: true,
  maintainAspectRatio: false,
  interaction: { mode: 'index', intersect: false },
  plugins: {
    legend: {
      position: 'bottom',
      labels: { boxWidth: 10, boxHeight: 10, usePointStyle: true, font: { family: 'Figtree' } },
    },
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
      position: 'left',
      grid: { color: '#d5d8dc55' },
      ticks: { font: { family: 'Figtree', size: 11 }, color: '#6b7280', precision: 0 },
      title: {
        display: true,
        text: 'Заказы',
        color: '#6b7280',
        font: { family: 'Figtree', size: 11 },
      },
    },
    y1: {
      beginAtZero: true,
      position: 'right',
      grid: { drawOnChartArea: false },
      ticks: { font: { family: 'Figtree', size: 11 }, color: '#6b7280' },
      title: {
        display: true,
        text: '₽',
        color: '#6b7280',
        font: { family: 'Figtree', size: 11 },
      },
    },
  },
}
</script>

<template>
  <div class="h-64 w-full">
    <Line :data="data" :options="options" />
  </div>
</template>
