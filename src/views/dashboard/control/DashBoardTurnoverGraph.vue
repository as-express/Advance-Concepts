<script lang="ts" setup>
import { ref } from 'vue';
import ApexCharts from 'vue3-apexcharts';
import senderRequest, { RequestResult } from '@/shared/request';
import formatUtils from '@/shared/format.utils';
import { themeConfig } from '@themeConfig';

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
const monthNameCurrent = ref()
const monthNamePrevious = ref()
const chartOptions = ref();
const theme = computed({
    get() {
        return themeConfig.app.theme.value
    },
    set(value: typeof themeConfig.app.theme.value) {
        themeConfig.app.theme.value = value
        localStorage.setItem(`${themeConfig.app.title}-theme`, value.toString())
    },
})
const fetch = async () => {
    isPreloader.value = true

    const { requestStatus, data } = <RequestResult>await sendGet('control/partner/get-stats', {})
    if (requestStatus) {
        const snapshotStats = data.snapShotStats;
        stats.value = {
            currentMonth: fillMissingDates(snapshotStats.currentMonth),
            previousMonth: fillMissingDates(snapshotStats.previousMonth),
        };
    }

    isPreloader.value = false
}

fetch()

const fillMissingDates = (snapshotStats: any[]) => {
    const filledStats = [];
    let lastAvailableData = null;

    snapshotStats.sort((a, b) => new Date(a.snapshotDate).getTime() - new Date(b.snapshotDate).getTime());

    for (let i = 0; i < snapshotStats.length; i++) {
        const currentData = snapshotStats[i];
        const currentDate = new Date(currentData.snapshotDate);

            while (lastAvailableData && snapshotStats.length > 0) {
            const lastDate = new Date(filledStats[filledStats.length - 1].snapshotDate);
            lastDate.setDate(lastDate.getDate() + 1);

            if (lastDate.toISOString().split('T')[0] === currentDate.toISOString().split('T')[0]) {
                break; 
            }

            const clonedData = { ...lastAvailableData, snapshotDate: lastDate.toISOString() };
            filledStats.push(clonedData);
        }
        filledStats.push(currentData);
        lastAvailableData = currentData;
    }
    const lastDate = new Date(filledStats[filledStats.length - 1].snapshotDate);
    const today = new Date();
    const currentMonth = today.getMonth()
    const monthToCheck = new Date(filledStats[0].snapshotDate).getMonth();
    if(currentMonth == monthToCheck) {
        while (lastDate.getDay() < today.getDay()) {
        lastDate.setDate(lastDate.getDate() + 1);
        const clonedData = { ...lastAvailableData, snapshotDate: lastDate.toISOString() };
        filledStats.push(clonedData.turnover);
    }
    }
    

    return filledStats;
};

function generateSeriesData(startDate: Date, endDate: Date, turnoverValues: Array<any>) {
    const data = [];
    const adjustedEndDate = new Date(endDate.getTime());
    adjustedEndDate.setHours(adjustedEndDate.getHours() + 5);

    const startTimestamp = startDate.getTime();
    const endTimestamp = adjustedEndDate.getTime();

    let currentDate = startTimestamp;
    let index = 0;
    while (currentDate <= endTimestamp) {
        data.push({ x: currentDate, y: turnoverValues[index].turnover[0].totalSum });
        index++
        currentDate += 24 * 60 * 60 * 1000;
    }
    return data;
}
const chartRef = ref(null)
const addOneMonth = (dateString) => {
    const date = new Date(dateString);
    date.setMonth(date.getMonth() + 1);
    return date.toISOString();
};

const removeOneMonth = (dateString) => {
    const date = new Date(dateString);
    date.setMonth(date.getMonth() - 1);
    return date.toISOString();
};

watch(theme, (newTheme) => {
    chartOptions.value.tooltip.theme = newTheme
    chartOptions.value.xaxis.labels.style.colors =
        newTheme === 'dark' ? '#FFF' : '#000'
    chartOptions.value.yaxis.labels.style.colors =
        newTheme === 'dark' ? '#FFF' : '#000'
    chartOptions.value.title.style.color =
        newTheme === 'dark' ? '#FFF' : '#000'
    chartOptions.value.legend.labels.colors =
        newTheme === 'dark' ? '#FFF' : '#000'
    if (chartRef.value) {
        chartRef.value.updateOptions({ ...chartOptions.value, series: series.value })
    }
})
watch(() => stats.value, () => {
    if (!stats.value) return;

    startDateCurrent.value = new Date(stats.value.currentMonth[0].snapshotDate);
    startDatePrevious.value = new Date(stats.value.previousMonth[0].snapshotDate);
    endDateCurrent.value = new Date(stats.value.currentMonth[stats.value.currentMonth.length - 1].snapshotDate);
    endDatePrevious.value = new Date(stats.value.previousMonth[stats.value.previousMonth.length - 1].snapshotDate);

    const previousStartAdjusted = new Date(startDatePrevious.value.setMonth(startDatePrevious.value.getMonth() + 1));
    const previousEndAdjusted = new Date(endDatePrevious.value.setMonth(endDatePrevious.value.getMonth() + 1))

    const previousMonthDate = new Date(startDatePrevious.value);
    previousMonthDate.setMonth(previousMonthDate.getMonth() - 1);
    monthNameCurrent.value = new Intl.DateTimeFormat('ru-RU', { month: 'long' }).format(startDateCurrent.value);
    monthNamePrevious.value = new Intl.DateTimeFormat('ru-RU', { month: 'long' }).format(previousMonthDate);
    
    stats.value.previousMonth.forEach(item => {
    item.snapshotDate = addOneMonth(item.snapshotDate);
});
    series.value = [
        { name: monthNameCurrent.value, data: generateSeriesData(startDateCurrent.value, endDateCurrent.value, stats.value.currentMonth) },
        { name: monthNamePrevious.value, data: generateSeriesData(previousStartAdjusted, previousEndAdjusted, stats.value.previousMonth) },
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
            style: {
                colors: theme.value === 'dark' ? '#FFF' : '#000',
            },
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
                    colors: theme.value === 'dark' ? '#FFF' : '#000',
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
                style: {
                    colors: theme.value === 'dark' ? '#FFF' : '#000',
                },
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
            style: {
                color: theme.value === 'dark' ? '#FFF' : '#000',  // Dynamic title color
            },
        },
        tooltip: {
            theme: theme.value,
            custom: ({ series, seriesIndex, dataPointIndex, w }: { series: number[], seriesIndex: number, dataPointIndex: number, w: any }) => {
                const value = series[seriesIndex][dataPointIndex];

                const currentData = seriesIndex === 0 ? stats.value.currentMonth[dataPointIndex] : stats.value.previousMonth[dataPointIndex];
            
                return `
                    <VCard class="p-3" ">
                        <VRow no-gutters>
                            <VCol cols="12" md="7">
                                <VCardText>
                                    ${generateTooltipContent(currentData, value, seriesIndex)}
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
            labels: {
                colors: theme.value === 'dark' ? '#FFF' : '#000',  
            },
        },
    }
}, { immediate: true })

const generateTooltipContent = (data: any, turnoverValue: number, seriesIndex: number) => {
    let snapshotDate = new Date(data.snapshotDate);

    if (seriesIndex === 1) {
        snapshotDate.setMonth(snapshotDate.getMonth() - 1);
    }
    return `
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
            ${generateStatRow('Дата', `${new Intl.DateTimeFormat('ru-RU', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(snapshotDate))}`)}
            ${generateStatRow('Оборот', formatNumber(turnoverValue) + ' т', 'text-success')}
        </div>
    `;
};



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
        <ApexCharts ref="chartRef" type="area" height="350" :options="chartOptions" :series="series" />
    </VCard>
</template>

<style scoped></style>
