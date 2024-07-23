<script setup lang="ts">
import { defineComponent, ref } from 'vue';
import { Chart, Grid, Line } from 'vue3-charts';
import { plByMonth } from '@/data';

const plByMonth = [
  { name: '1', pl: 1000, avg: 500, inc: 300 },
  { name: '2', pl: 2000, avg: 900, inc: 400 },
  { name: '3', pl: 400, avg: 400, inc: 500 },
  { name: '4', pl: 3100, avg: 1300, inc: 700 },
  { name: '5', pl: 200, avg: 100, inc: 200 },
  { name: '6', pl: 600, avg: 400, inc: 300 },
  { name: '7', pl: 500, avg: 90, inc: 100 },
  { name: '8', pl: 1000, avg: 500, inc: 300 },
  { name: '9', pl: 2000, avg: 900, inc: 400 },
  { name: '10', pl: 400, avg: 400, inc: 500 },
  { name: '11', pl: 3100, avg: 1300, inc: 700 },
  { name: '12', pl: 200, avg: 100, inc: 200 },
  { name: '13', pl: 600, avg: 400, inc: 300 },
  { name: '14', pl: 500, avg: 90, inc: 100 },
  { name: '15', pl: 1000, avg: 500, inc: 300 },
  { name: '16', pl: 2000, avg: 900, inc: 400 },
  { name: '17', pl: 400, avg: 400, inc: 500 },
  { name: '18', pl: 3100, avg: 1300, inc: 700 },
  { name: '19', pl: 200, avg: 100, inc: 200 },
  { name: '20', pl: 600, avg: 400, inc: 300 },
  { name: '21', pl: 500, avg: 90, inc: 100 },
  { name: '22', pl: 1000, avg: 500, inc: 300 },
  { name: '23', pl: 2000, avg: 900, inc: 400 },
  { name: '24', pl: 400, avg: 400, inc: 500 },
  { name: '25', pl: 3100, avg: 1300, inc: 700 },
  { name: '26', pl: 200, avg: 100, inc: 200 },
  { name: '27', pl: 600, avg: 400, inc: 300 },
  { name: '28', pl: 500, avg: 90, inc: 100 },
  { name: '29', pl: 500, avg: 90, inc: 100 },
  { name: '30', pl: 500, avg: 90, inc: 100 },
];


const data = ref(plByMonth);
const direction = ref('horizontal');
const margin = ref({
  left: 0,
  top: 20,
  right: 20,
  bottom: 0,
});

defineComponent({
  name: 'LineChart',
  components: { Chart, Grid, Line },
  setup() {
    return { data, direction, margin };
  },
});
</script>

<template>
  <h2 class="text-center m-10 0">АНАЛИТИКА</h2>
  <div id="lineChart" class="flex m-auto text-center ">
    <Chart
      :size="{ width: 1400, height: 400 }"
      :data="data"
      :margin="margin"
      :direction="direction"
    >
      <template #layers>
        <Grid strokeDasharray="2,2" />
        <Line :dataKeys="['name', 'pl']"  :lineStyle="{ stroke: 'yellowgreen' }" type="normal"/>
        <Line :dataKeys="['name', 'avg']" :lineStyle="{ stroke: 'red' }" type="normal" />
      </template>
    </Chart>
  </div>
</template>

<style>

</style>
