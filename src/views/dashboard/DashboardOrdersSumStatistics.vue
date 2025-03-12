<script lang="ts" setup>
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import ApexCharts from 'vue3-apexcharts'
import senderRequest from '@/shared/request'
import { RequestResult } from '@/shared/request'
import { themeConfig } from '@themeConfig'
import ApiKeyModal from '@/views/trade/shop/ApiKeyModal.vue'

const { sendGet } = senderRequest()
const selected = ref('today')
const chartRef = ref(null)
const stats = ref([])
const isPreloaderStats = ref(true)
const isApikeyDialogVisible = ref(false)
const props = defineProps<{
  shops: [],
}>()
const selectedShop = ref(props.shops[0]) 

const theme = computed({
  get() {
    return themeConfig.app.theme.value
  },
  set(value: typeof themeConfig.app.theme.value) {
    themeConfig.app.theme.value = value
    localStorage.setItem(`${themeConfig.app.title}-theme`, value.toString())
  },
})

const getStats = async () => {
    isPreloaderStats.value = true

    stats.value = []
    if (selectedShop.value?.apiToken) {
      const { requestStatus, data } = <RequestResult>(
      await sendGet('chart-stats/get-order-stats', {
        shopId: selectedShop.value.id,
        period: selected.value,
      })
    )

    if (data) {
      stats.value = data.orders
    }
  }
  isPreloaderStats.value = false

}

onMounted(() => {
  getStats()
})

watch(selectedShop, async() => {
  if (selectedShop.value?.apiToken) {
    await getStats()
  }else{
    stats.value = []
  }
  await nextTick()
})

watch(
  () => selected.value,
  async (newSelected) => {
    if (selectedShop.value?.apiToken) {
      await getStats()
    } else {
      stats.value = []
      
    }
    await nextTick() 
  }
)


watch(() => props.shops, (newShops) => {
  if (newShops.length) {
    selectedShop.value = newShops[0];
  }
}, { immediate: true });

const groupedData = computed(() => {
  if (!stats.value) return [];

  
  const result = stats.value.reduce((acc, curr) => {
    const date = new Date(curr.date); 

    const hour = date.getHours();
    const day = date.getDate();
    const month = date.getMonth();
    const year = date.getFullYear();

    let key = '';
    let formattedDate = '';

 

    if (selected.value === 'today' || selected.value === 'yesterday') {
      key = `${hour}-${day}-${month}-${year}`;
      formattedDate = date.toLocaleString('ru-RU', {  hour: '2-digit' });
      formattedDate += ':00';
    } else if (selected.value === 'week' || selected.value === 'month') {
      key = `${day}-${month}-${year}`;
      formattedDate = date.toLocaleString('ru-RU', { day: 'numeric', month: 'long' });
    } else if (selected.value === 'year') {
      key = `${month}-${year}`;
      formattedDate = date.toLocaleString('ru-RU', { month: 'long' });
    }

    const status = curr.status;
    if (!acc[key]) acc[key] = { 
      ACCEPTED_BY_MERCHANT: 0, CANCELLED: 0, APPROVED_BY_BANK: 0, 
      CANCELLING: 0, COMPLETED: 0, RETURNED: 0, 
      KASPI_DELIVERY_RETURN_REQUESTED: 0, date: formattedDate
    };

    acc[key][status] += curr.price;
    return acc;
  }, {} as Record<string, { 
    ACCEPTED_BY_MERCHANT: number; CANCELLED: number; APPROVED_BY_BANK: number; 
    CANCELLING: number; COMPLETED: number; RETURNED: number; 
    KASPI_DELIVERY_RETURN_REQUESTED: number; date: string;
  }>);

  return Object.values(result).map(item => ({
    date: item.date,
    ACCEPTED_BY_MERCHANT: item.ACCEPTED_BY_MERCHANT,
    COMPLETED: item.COMPLETED,
    APPROVED_BY_BANK: item.APPROVED_BY_BANK,
    CANCELLING: item.CANCELLING,
    CANCELLED: item.CANCELLED,
    RETURNED: item.RETURNED,
    KASPI_DELIVERY_RETURN_REQUESTED: item.KASPI_DELIVERY_RETURN_REQUESTED,
  }));
});



const apexOptions = computed(() => ({
    chart: {
        type: 'bar',
        stacked: true,
        toolbar: {
            show: false, 
        },
    },
    plotOptions: {
        bar: {
            horizontal: false,
            stacked: true,
        },
    },
    dataLabels: {
        enabled: (selected.value === 'month') ? false : true, 
        formatter: (value) => `${new Intl.NumberFormat('ru-RU').format(value)} ₸`, 
        style: {
            colors: [theme.value === 'dark' ? '#FFF' : '#000'], 
        },
    },
    xaxis: {
        categories: groupedData.value.map(item => item.date),
        labels: {
            style: {
                colors: theme.value === 'dark' ? '#FFF' : '#000',
            },
        },
    },
    yaxis: {
        min: 0,
        labels: {
            show: true,
            style: {
                colors: theme.value === 'dark' ? '#FFF' : '#000',
            },
            formatter: (value) => `${new Intl.NumberFormat('ru-RU').format(value)} ₸`, 
        },
    },

    legend: {
        position: 'bottom',
        labels: {
            colors: theme.value === 'dark' ? '#FFF' : '#000',
        },
    },
    tooltip: {
        enabled: true,
        theme: theme.value,
        y: {
            formatter: (value) => new Intl.NumberFormat('ru-RU').format(value),
        },
    },
}));



const apexSeries = computed(() => [
  {
    name: 'Принятые',
    data: groupedData.value.map(item => item.ACCEPTED_BY_MERCHANT + item.APPROVED_BY_BANK),
  },
  {
    name: 'Выданные',
    data: groupedData.value.map(item => item.COMPLETED),
  },
  {
    name: 'Возврат',
    data: groupedData.value.map(item => item.RETURNED),
  },
  {
    name: 'Отмененные',
    data: groupedData.value.map(item => item.CANCELLED),
  },
  {
    name: 'В процессе отмены',
    data: groupedData.value.map(item => item.KASPI_DELIVERY_RETURN_REQUESTED),
  },
]);


watch(theme, (newTheme) => {
  const newColor = newTheme === 'dark' ? '#FFF' : '#000';

  apexOptions.value.xaxis.labels.style.colors = newColor;
  apexOptions.value.yaxis.labels.style.colors = newColor;

  apexOptions.value.tooltip.theme = newTheme;

  if (chartRef.value) {
    chartRef.value.updateOptions({
      ...apexOptions.value,
      series: apexSeries.value,
    });
  }
});


</script>


<template>
  <VCard >
    <div class="pa-6">
      <VBtnToggle 
        variant="outlined"
        density="compact"
        class="auto bg d-flex justify-center flex-wrap mb-3"
        divided
        color="primary"
        v-model="selectedShop"
        mandatory
      >
        <template v-for="(shop, key) in props.shops" :key="key">
          <VBtn class="auth-bg" :value="shop">{{ shop.name }}</VBtn>
        </template>
      </VBtnToggle>   
    <div class="d-flex justify-center pb-3 text-h5">Сумма заказов</div>
    <VBtnToggle
      variant="outlined"
      density="compact"
      class="overflow-x-auto flex-nowrap d-flex justify-center"
      divided
      color="primary"
      v-model="selected"
      mandatory
    >
      <VBtn class="auth-bg" border="sm" value="yesterday">Вчера</VBtn>
      <VBtn class="auth-bg" border="sm" value="today">Сегодня</VBtn>
      <VBtn class="auth-bg" border="sm" value="week">Неделя</VBtn>
      <VBtn class="auth-bg" border="sm" value="month">Месяц</VBtn>
      <VBtn class="auth-bg" border="sm" value="year">Год</VBtn>
    </VBtnToggle>
  </div>
    <ApexCharts ref="chartRef" v-if="groupedData.length" type="bar" :options="apexOptions" :series="apexSeries"  height="350px"/>
    <div v-else-if="!selectedShop.apiToken" class="loading-height">
      <div class="text-center mt-8">
        <h2 class="mt-2">API ключ не добавлен</h2>
        <h3>Но это легко исправить 😉</h3>
        <VBtn
          @click="isApikeyDialogVisible = true"
          prepend-icon="tabler-plus"
          class="mt-6"
          variant="tonal"
        >
          Добавить API ключ
        </VBtn>
      </div>
    </div>
    <div class="loading-height" v-else-if="!stats.length && !isPreloaderStats">Нет заказов</div>
    <div class="loading-height" v-else>
        <VProgressCircular indeterminate color="primary" />
    </div>
    <ApiKeyModal
      v-if="isApikeyDialogVisible"
      :shop-name="selectedShop?.name"
      :shop-id="selectedShop?.id"
      :api-token="selectedShop?.apiToken"
      @close="isApikeyDialogVisible = false"
      @update="getStats"
    />
  </VCard>
</template>

<style scoped>
.loading-height{
    height: 350px;
    display: flex;
    justify-content: center;
    align-items: center;
}
</style>
