<script lang="ts" setup>
import { createChart } from 'lightweight-charts'
import formatUtils from '@/plugins/format.utils'
import { useThemeConfig } from '@core/composable/useThemeConfig'

const props = defineProps<Props>()

const { formatNumber, formatHumanMonth } = formatUtils()

interface Props {
  data: any
  period: string
}
const period = ref(props.period)

let chart: any
let areaSeries: any
const chartContainer = ref()
const toolTip = ref()

const myPriceFormatter = (p: number) => p.toFixed(0)

const vuetifyTheme = useThemeConfig().theme

const layout = (theme: string) => {
  let style = {
    textColor: 'black',
    horzColor: '#eee',
    vertColor: '#fff',
  }

  let series = {
    lineColor: 'rgb(0, 151, 235)',
    bottomColor: 'rgb(0, 151, 235, 0.04)',
    topColor: 'rgb(0, 207, 232, 0.04)',
  }

  if (theme === 'dark') {
    style = {
      textColor: 'white',
      horzColor: 'rgb(207, 211, 236, 0.1)',
      vertColor: 'transparent',
    }

    series = {
      lineColor: 'rgb(0, 207, 232)',
      bottomColor: 'rgb(0, 207, 232, 0.04)',
      topColor: 'rgb(0, 151, 235, 0.04)',
    }
  }

  return {
    chart: {
      height: 280,
      rightPriceScale: {
        scaleMargins: {
          top: 0.2,
          bottom: 0.2,
        },
        borderVisible: true,
      },
      timeScale: {
        timeVisible: props.period === 'today' || props.period === 'yesterday',
        borderVisible: true,
        visible: true,
        secondsVisible: false,
      },
      layout: {
        textColor: style.textColor,
        backgroundColor: 'transparent',
      },
      grid: {
        horzLines: {
          color: style.horzColor,
        },
        vertLines: {
          color: style.vertColor,
        },
      },
      localization: {
        priceFormatter: myPriceFormatter,
      },
    },
    series: {
      topColor: series.topColor,
      bottomColor: series.bottomColor,
      lineColor: series.lineColor,
      lineWidth: 2,
    },
  }
}

const getDate = (time: number) => {
  const date = new Date(time * 1000)
  let dateString = `${date.getDate()} ${formatHumanMonth(date.getMonth(), true)}`
  if (props.period === 'today' || props.period === 'yesterday')
    dateString += ` ${date.getHours()}:${date.getMinutes() < 10 ? '0' : ''}${date.getMinutes()}`

  else
    dateString += ` ${date.getFullYear()}`

  return dateString
}

onMounted(async () => {
  if (props.data.length) {
    const formattedData = props.data.map((item: { time: any; value: any }) => ({
      time: Date.parse(item.time) / 1000,
      value: parseInt(item.value),
    }))

    chart = createChart(chartContainer.value, layout(vuetifyTheme.value).chart)

    areaSeries = chart.addAreaSeries(layout(vuetifyTheme.value).series)

    areaSeries.setData(formattedData)

    const toolTipMargin = 15

    toolTip.value.style.display = 'none'

    chart.subscribeCrosshairMove((param: any) => {
      if (
        param.point === undefined
        || !param.time
        || param.point.x < 0
        || param.point.x > chartContainer.value.clientWidth
        || param.point.y < 0
        || param.point.y > chartContainer.value.clientHeight
      ) {
        toolTip.value.style.display = 'none'
      } else {
        const price = param.seriesPrices.get(areaSeries)

        toolTip.value.style.display = 'block'

        toolTip.value.innerHTML = '<div id="schedule-toolTip" class="pt-2 pb-2 pr-3 pl-3 border border-md border-opacity-75 border-primary text-standart-theme">'
          + '<div class="text-sm">Оборот</div>'
          + `<div class="text-no-wrap font-weight-semibold">${formatNumber(price)} ₸</div>`
          + `<div class="text-no-wrap text-sm">${getDate(param.time)}</div>`
          + '<div>'

        const x = param.point.x
        const y = param.point.y

        const toolTipWidth = toolTip.value.clientWidth
        const toolTipHeight = toolTip.value.clientHeight

        let left = x + toolTipMargin
        if (left > chartContainer.value.clientWidth - toolTipWidth)
          left = x - toolTipMargin - toolTipWidth

        let top = y + toolTipMargin
        if (top > chartContainer.value.clientHeight - toolTipHeight)
          top = y - toolTipHeight - toolTipMargin

        toolTip.value.style.left = `${left}px`
        toolTip.value.style.top = `${top}px`
      }
    })

    chart.timeScale().fitContent()
  }
})

watch(vuetifyTheme, val => {
  const currentLayout = layout(val)

  chart.applyOptions(currentLayout.chart)
  areaSeries.applyOptions(currentLayout.series)
})
</script>

<template>
  <VRow>
    <VCol
      cols="12"
      md="12"
    >
      <div
        ref="toolTip"
        class="position-absolute"
        style="z-index:1000;"
      />
      <div
        v-if="data.length"
        ref="chartContainer"
        class="lw-chart"
        style="width:100%"
      />
      <VCardText v-else>
        <span class="text-secondary">Продажи за выбранный период отсутствуют</span>
      </VCardText>
    </VCol>
  </VRow>
</template>

<style lang="scss">
.lw-chart {
  color: red!important;
}
</style>
