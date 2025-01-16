<script setup lang="ts">
import { ref, computed } from 'vue';
import AppDateTimePicker from '@/@core/components/AppDateTimePicker.vue'
import SubmitBtn from '@/views/components/ui/buttons/SubmitBtn.vue'
import senderRequest, { RequestResult } from '@/shared/request';
import { ShopOrderStatus } from '@/shared/kaspi-reviews/interfaces';
import { Russian } from 'flatpickr/dist/l10n/ru.js';

const { sendPost, sendGet } = senderRequest()
interface IShop {
  id: number;
  name: string;
  createdDate: Date;
  messageTemplate: any;
  uniqueId: string;
  isTestPeriodKaspiReview: boolean;
  isKaspiReviewsOn: boolean;
}
const today = new Date();
const isPreloader = ref(false)
const dateRange = ref()
const example = ref('')
const text = ref('')
const dateFrom = ref()
const dateTo = ref()
const isOpen = ref(true);
const ordersSelected = ref(null)
const props = defineProps<{
  shop: IShop;
}>();

const dateRangeConfig = computed(() => ({
  mode: 'range',
  minDate: new Date('2024-09-01').toISOString(),
  maxDate: today.toISOString(),
  locale: Russian, 
}));

const isSubmitDisabled = computed(() => {
  return (ordersSelected.value === null || ordersSelected.value === 0) || text.value === '' || (props.shop.isTestPeriodKaspiReview === false && props.shop.isKaspiReviewsOn === false);
});

watch(text, (newText) => {
  let updatedText = newText
  placeholders.forEach((placeHolder) => {
    updatedText = updatedText.replaceAll(
      placeHolder.placeholder,
      placeHolder.dummy,
    )
  })
  example.value = updatedText
})


watch(dateRange, async (newRange) => {
  if (newRange && newRange.includes(' — ')) {
    const [from, to] = newRange.split(' — ');
    const dateFromValue = new Date(from);
    const dateToValue = new Date(to);
    const differenceInDays = (dateToValue.getTime() - dateFromValue.getTime()) / (1000 * 60 * 60 * 24);

    if (differenceInDays > 30) {
      dateFrom.value = dateFromValue.toISOString();
      dateTo.value = new Date(dateFromValue.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString(); 
      dateRange.value = `${dateFrom.value} — ${dateTo.value}`; 
    } else {
      dateFrom.value = from;
      dateTo.value = to;

      isPreloader.value = true;
      const { requestStatus, data } = <RequestResult>(
        await sendGet('/shop/get-dispatch-orders-count', {
          shopId: props.shop.id,
          ordersFrom: dateFrom.value,
          ordersTo: dateTo.value,
        })
      );
      if (requestStatus) {
        ordersSelected.value = data.count;
        await nextTick();
      }
      isPreloader.value = false;
    }
  } else {
    dateFrom.value = '';
    dateTo.value = '';
  }
});


const placeholders = [
  {
    placeholder: '{{ firstname }}',
    title: 'Имя покупателя',
    dummy: 'Андрей',
  },
  {
    placeholder: '{{ shopName }}',
    title: 'Название магазина',
    dummy: 'Здесь_будет_название_вашего_магазина',
  },
  {
    placeholder: '{{ shopProductsLink }}',
    title: 'Ссылка на товары',
    dummy: `https://kaspi.kz/shop/search/?q=:allMerchants:${props.shop.uniqueId}`,
  },
]
interface Emit {
  (e: 'close'): void;
}
const emit = defineEmits<Emit>();
const close = () => {
  emit('close');
};
const saveTemplate = async () => {
  isPreloader.value = true
  if (dateRange.value) {
    const [from, to] = dateRange.value.split(' — ')
    dateFrom.value = from
    dateTo.value = to
  }
  const { requestStatus, data } = <RequestResult>(
    await sendPost('/shop/orders-dispatch', {
      shopId: props.shop.id,
      ordersFrom: dateFrom.value,
      ordersTo: dateTo.value,
      type: ShopOrderStatus.ORDERS_DISPATCH,
      text: text.value
    })
  )
  isPreloader.value = false
  close()
}
</script>

<template>
  <VDialog v-model="isOpen" persistent width="600" height="600">
    <DialogCloseBtn @click="close" />
    <VCard class="px-3 py-5">
      <VLabel class="mb-3 text-body-2 text-high-emphasis" text="Выберите заказы до 30 дней" />
        <AppDateTimePicker
          v-model="dateRange"
          label="Выбрать период"
          :config="dateRangeConfig"
        />
        <div v-if="ordersSelected  !== null" class="mt-3">Выбрано заказов: {{ ordersSelected }}</div>
        <div class="app-textarea flex-grow-1" :class="$attrs.class">
          <VLabel class="my-3 text-body-2 text-high-emphasis" text="Шаблон" />
          <div class="d-flex gap-4">
            <VChip
              size="small"
              rounded="0"
              class="mb-1 bg-light-success"
              v-for="placeholder of placeholders"
              @click="text += placeholder.placeholder"
            >
              {{ placeholder.title }}
            </VChip>
          </div>
          <VTextarea variant="outlined" v-model="text" />
          <div class="mt-4">
            <VLabel
              class="mb-1 text-body-2 text-high-emphasis"
              text="Предварительный просмотр"
            />
            <VTextarea variant="outlined" v-model="example" :readOnly="true" />
          </div>
        </div>
      <SubmitBtn
        class="mt-6"
        :preloader="isPreloader"
        btn-text="Добавить"
        width="200"
        :disabled="isSubmitDisabled"
        @click="saveTemplate"
      />
    </VCard>
  </VDialog>
</template>

<style scoped>
/* Your styles here */
</style>