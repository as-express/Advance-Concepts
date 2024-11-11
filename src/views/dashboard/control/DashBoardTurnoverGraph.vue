<script lang="ts" setup>
import { ref } from 'vue';
import ApexCharts from 'vue3-apexcharts';
import senderRequest, { RequestResult } from '@/shared/request';
import formatUtils from '@/shared/format.utils';

const { formatNumber } = formatUtils()
const {
    sendGet,
} = senderRequest()

const stats = ref()
const isPreloader = ref(true)
const startDateCurrent = ref()
const endDateCurrent = ref()
const startDatePrevious = ref()
const endDatePrevious = ref()
const series = ref<{ name: string; data: { x: number; y: number; }[] }[]>([]);
const chartOptions = ref();

const fetch = async () => {
    isPreloader.value = true

    const { requestStatus, data } = <RequestResult>await sendGet('control/partner/get-stats', {})
    if (requestStatus) {
        stats.value = data.snapShotStats
    }

    isPreloader.value = false
}

fetch()

function generateSeriesData(startDate: Date, endDate: Date, turnoverValues: Array<any>) {
    const data = [];
    let currentDate = startDate.getTime();
    let index = 0;
    while (currentDate <= endDate.getTime()) {
        data.push({ x: currentDate, y: turnoverValues[index].turnover[0].totalSum });
        index++
        currentDate += 24 * 60 * 60 * 1000;
    }
    return data;
}

watch(() => stats.value, () => {
    if (!stats.value) return;

    startDateCurrent.value = new Date(stats.value.currentMonth[0].snapshotDate);
    startDatePrevious.value = new Date(stats.value.previousMonth[0].snapshotDate);
    endDateCurrent.value = new Date(stats.value.currentMonth[stats.value.currentMonth.length - 1].snapshotDate);
    endDatePrevious.value = new Date(stats.value.previousMonth[stats.value.previousMonth.length - 1].snapshotDate);

    const previousStartAdjusted = new Date(startDatePrevious.value.setMonth(startDatePrevious.value.getMonth() + 1));
    const previousEndAdjusted = new Date(endDatePrevious.value.setMonth(endDatePrevious.value.getMonth() + 1))

    const monthNameCurrent = startDateCurrent.value.toLocaleString('ru-RU', { month: 'long' });
    const monthNamePrevious = startDatePrevious.value.toLocaleString('ru-RU', { month: 'long' });


    series.value = [
        { name: monthNameCurrent, data: generateSeriesData(startDateCurrent.value, endDateCurrent.value, stats.value.currentMonth) },
        { name: monthNamePrevious, data: generateSeriesData(previousStartAdjusted, previousEndAdjusted, stats.value.previousMonth) },
    ];

    chartOptions.value = {
        chart: {
            type: 'area',
            stacked: false,
            height: 350,
            zoom: {
                enabled: false,
            },
        },
        dataLabels: {
            enabled: false,
        },
        markers: {
            size: 0,
        },
        fill: {
            type: 'gradient',
            gradient: {
                shadeIntensity: 1,
                inverseColors: false,
                opacityFrom: 0.45,
                opacityTo: 0.05,
                stops: [20, 100, 100, 100],
            },
        },
        yaxis: {
            labels: {
                style: {
                    colors: '#8e8da4',
                },
                offsetX: 0,
                formatter: (val: number) => {
                    return new Intl.NumberFormat().format(val);
                },
            },
            axisBorder: {
                show: false,
            },
            axisTicks: {
                show: false,
            },
        },
        xaxis: {
            type: 'datetime',
            tickAmount: 8,
            min: startDatePrevious.value.getTime(),
            max: endDatePrevious.value.getTime(),
            labels: {
                rotate: -15,
                rotateAlways: true,
                formatter: (val: string, timestamp: number) => {
                    return new Intl.DateTimeFormat('ru-RU', {
                        day: '2-digit',
                        month: 'short',
                    }).format(new Date(timestamp));
                },
            },
        },
        title: {
            text: 'Текущий и прошлый месяц',
            align: 'left',
            offsetX: 14,
        },
        tooltip: {
            custom: ({ series, seriesIndex, dataPointIndex, w }: { series: number[], seriesIndex: number, dataPointIndex: number, w: any }) => {
                const value = series[seriesIndex][dataPointIndex];

                const currentData = seriesIndex === 0 ? stats.value.currentMonth[dataPointIndex] : stats.value.previousMonth[dataPointIndex];

                return `
                    <VCard class="p-3" ">
                        <VRow no-gutters>
                            <VCol cols="12" md="7">
                                <VCardText>
                                    ${generateTooltipContent(currentData, value)}
                                </VCardText>
                            </VCol>
                        </VRow>
                    </VCard>
                `
            },
        },
        legend: {
            position: 'top',
            horizontalAlign: 'right',
            offsetX: -10,
        },
    }
}, { immediate: true })

const generateTooltipContent = (data: any, turnoverValue: number) => `
    <div>
        ${generateStatRow('Всего партнеров', data.total)}
        ${generateStatRow('Оплачиваемые', `${data.paidQuantity} (${data.lowTariffQuantity}, ${data.highTariffQuantity})`, 'text-success')}
        ${generateStatRow('Замороженные', data.frozenQuantity, 'text-info')}
        ${generateStatRow('Просроченные', data.overdueQuantity, 'text-error')}
        ${generateStatRow('Тестовые', data.testQuantity, 'text-warning')}
        ${generateStatRow('Тест просроченные', data.overdueTestQuantity, 'text-error')}
        ${generateStatRow('Особенные', data.freeQuantity, 'text-info')}
        ${generateStatRow('Отказы', data.failQuantity)}
        ${generateStatRow('На балансе', formatNumber(data.totalBalance) + ' ₸')}
        ${generateStatRow('Месячный заход ~', formatNumber(data.monthSum) + ' ₸')}
        ${generateStatRow('Средний чек ~', formatNumber(data.averageCheck) + ' ₸')}
        <hr />
        <br />
        ${generateStatRow('Дата', new Intl.DateTimeFormat('ru-RU', { day: '2-digit', month: 'short', year: 'numeric', }).format(new Date(data.snapshotDate)))}
        ${generateStatRow('Оборот', formatNumber(turnoverValue) + ' т', 'text-success')}
    </div>
`;


const generateStatRow = (label: string, value: string | number, valueClass = '') => {
    return `
    <div class="d-flex justify-space-between text-subtitle-2">
        <span class="${label === "Оборот" ? "font-weight-bold text-lg" : "font-weight-regular"}">${label}</span>
        <span class="${label === "Оборот" ? "font-weight-bold text-lg" : "font-weight-regular"} ${valueClass}">${value}</span>
    </div>
`;
}
</script>

<template>
    <VCard v-if="!isPreloader" class="p-5">
        <ApexCharts type="area" height="350" :options="chartOptions" :series="series" />
    </VCard>
</template>

<style scoped></style>
