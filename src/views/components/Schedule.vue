<script setup lang="ts">
import { createChart } from 'lightweight-charts'
import senderRequest from '@/plugins/request'

const {
  sendGet,
} = senderRequest()

let chart
const chartContainer = ref()

onMounted(async () => {
  const res = <any> await sendGet('schedule-get/get-schedules', {})
  const { schedules, levels, signals } = res.data

  const candles = schedules

  console.log('CANDLES', res.data)
  console.log('LEVELS', levels);

  // candles.value = res
  chart = createChart(chartContainer.value, {
    layout: {
      background: { color: 'transparent' },
      textColor: '#C3BCDB',
    },
    grid: {
      vertLines: { color: '#444' },
      horzLines: { color: '#444' },
    },
  })

  const currentLocale = window.navigator.languages[0]

  const myPriceFormatter = (p: any) => p.toFixed(5)

  chart.applyOptions({
    localization: {
      priceFormatter: myPriceFormatter,
    },
    timeScale: {
      rightOffset: 50,
      barSpacing: 12,
      fixLeftEdge: false,
      lockVisibleTimeRangeOnResize: true,
      rightBarStaysOnScroll: true,
      borderVisible: true,
      borderColor: 'grey',
      visible: true,
      timeVisible: true,
      shiftVisibleRangeOnNewBar: true,
    },
  })

  // chart.timeScale().applyOptions({ shiftVisibleRangeOnNewBar: true })

  const mainSeries = chart.addCandlestickSeries()

  mainSeries.setData(candles)

  // chart.subscribeCrosshairMove(param => {
  //   if (param.time) {
  //     const price = param.seriesPrices.get(candles)
  //
  //     firstRow.innerText = 'ETC USD 7D VWAP' + `  ${price.toFixed(2)}`
  //   }
  //   else {
  //     firstRow.innerText = 'ETC USD 7D VWAP'
  //   }
  // })

  // const datesForMarkers = [candles[candles.length - 49], candles[candles.length - 19]]
  // let indexOfMinPrice = 0
  // for (let i = 1; i < datesForMarkers.length; i++) {
  //   if (datesForMarkers[i].high < datesForMarkers[indexOfMinPrice].high)
  //     indexOfMinPrice = i
  // }
  const markers = []
  for (let i = 0; i < signals.length; i++) {
    const { index, type, result, pattern } = signals[i]
    const shape = type === 'sell' ? 'arrowDown' : 'arrowUp'

    markers.push({ time: candles[index].time, position: 'aboveBar', color: type === 'sell' ? '#e91e63' : 'green', shape, text: `${pattern}` })
  }
  mainSeries.setMarkers(markers)

  // const oneSupport = {
  //   price: level,
  //   color: '#be12386e',
  //   lineWidth: 20,
  //
  //   axisLabelVisible: true,
  //   title: 'Уровень',
  // }
  //
  // const color = ['#680000', '#a80000', '#ff4343', '#00872e', '#5ea7ff', '#006beb', '#00387b']
  // const percent = [100, 61.8, 50, 38.2, 23.6, 0]

  levels.forEach((l, i) => {
    console.log(l, i)

    // eslint-disable-next-line @typescript-eslint/no-shadow
    const oneSupport = {
      price: parseFloat(l),
      //color: color[i],
      lineWidth: 1,

      axisLabelVisible: true,

      //title: percent[i],
    }

    mainSeries.createPriceLine(oneSupport)
  })

  // const candleStickData = chart.ISeriesApi.generateCandlestickData()
})
</script>

<template>
  <div
    ref="chartContainer"
    class="lw-chart border"
    style="width: 100%; height: 100%;"
  />
</template>
