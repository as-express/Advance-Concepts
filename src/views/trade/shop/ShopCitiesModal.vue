<script lang="ts" setup>
import DialogCloseBtn from '@core/components/DialogCloseBtn.vue'
import PreloaderCircular from '@/views/components/ui/PreloaderCircular.vue'
import type { RequestResult } from '@/plugins/request'
import senderRequest from '@/plugins/request'
import formatUtils from '@/plugins/format.utils'
import ConfirmationDialog from '@/views/components/ConfirmationDialog.vue'

const props = defineProps<Props>()
const emit = defineEmits<Emit>()
const { formatNumber } = formatUtils()
interface Props {
  id: number
}

const isConfirmBuyCityDialogOpen = ref(false)
const isConfirmDisableCityDialogOpen = ref(false)
const isPreloader = ref(false)
const isDialogVisible = true

const {
  sendGet,
  sendPost,
} = senderRequest()

interface Emit {
  (e: 'close'): void
}

const cityList = ref([])
const price = ref()
const totalSumPurchased = ref()
const purchasedCityQuantity = ref()
const selectedCityName = ref('')
const selectedCityId = ref()
const recalculationPrice = ref()
const currentBalance = ref()

const fetchList = async () => {
  isPreloader.value = true

  const { requestStatus, data } = <RequestResult> await sendGet('shop/city/get-list', {
    id: props.id,
  })

  if (requestStatus) {
    if (data.list)
      cityList.value = data.list
    price.value = data.price
    totalSumPurchased.value = data.totalSumPurchased
    purchasedCityQuantity.value = data.purchasedCityQuantity
    recalculationPrice.value = data.recalculationPrice
    currentBalance.value = data.currentBalance
  }
  isPreloader.value = false
}

fetchList()

const close = () => {
  emit('close')
}

const buyCity = async (shopCityId: number, cityName: string) => {
  isConfirmBuyCityDialogOpen.value = true
  selectedCityId.value = shopCityId
  selectedCityName.value = cityName
}

const disableCity = async (shopCityId: number, cityName: string) => {
  isConfirmDisableCityDialogOpen.value = true
  selectedCityId.value = shopCityId
  selectedCityName.value = cityName
}

const confirmBuyCity = async (isConfirm: boolean) => {
  if (!isConfirm)
    return

  const { requestStatus } = <RequestResult> await sendPost('shop/city/buy', {
    id: selectedCityId.value,
    shopId: props.id,
  })

  if (requestStatus)
    await fetchList()
}

const confirmDisableCity = async (isConfirm: boolean) => {
  if (!isConfirm)
    return

  const { requestStatus } = <RequestResult> await sendPost('shop/city/cancel-buy', {
    id: selectedCityId.value,
    shopId: props.id,
  })

  if (requestStatus)
    await fetchList()
}

const changeMainCity = async (shopCityId: number) => {
  const { requestStatus } = <RequestResult> await sendPost('shop/change-main-city', {
    id: shopCityId,
    shopId: props.id,
  })

  if (requestStatus)
    await fetchList()
}

const resolveStatus = (status: string) => {
  if (status === 'ACTIVE')
    return { text: 'Куплен', color: 'success' }

  return { text: 'Неактивен', color: 'secondary' }
}
</script>

<template>
  <div>
    <VDialog
      v-model="isDialogVisible"
      scrollable
      persistent
      max-width="800"
    >
      <DialogCloseBtn @click="close" />

      <VCard>
        <VCardItem class="pb-5">
          <VCardTitle>Ваши города</VCardTitle>
        </VCardItem>
        <VDivider />
        <VCardText
          style="max-height: 350px;"
          class="pa-0"
        >
          <div class="text-sm d-flex gap-2 flex-column pa-6">
            <div
              v-if="1 === 2"
              class="font-weight-semibold"
            >
              Купленные города: {{ purchasedCityQuantity }} шт. / на сумму: {{ formatNumber(totalSumPurchased) }} ₸
            </div>
            <div class="mt-1 font-weight-semibold text-secondary">
              Цена за 1 город: 4 000 ₸
            </div>
            <div
              v-if="1 === 2"
              class="d-flex flex-column gap-1"
            >
              <span>До 3 шт - 5 000 ₸</span>
              <span>До 15 шт - 4 000 ₸</span>
              <span>До 60 шт - 3 000 ₸</span>
              <span>Свыше 60 шт - 2 000 ₸</span>
            </div>
            <div class="text-warning mt-1">
              Если Вы хотите купить город которого нет в списке, добавьте точку продаж в кабинете KASPI
            </div>
          </div>
          <VTable
            v-if="!isPreloader"
            class="mt-2 border-b-0"
          >
            <thead>
              <tr class="tr-shop">
                <th class="pl-6">
                  Название
                </th>
                <th>Статус</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="(city, indexCity) in cityList"
                :key="indexCity"
                :class="indexCity % 2 ? 'tr-shop' : ''"
              >
                <td class="pl-6">
                  <div class="d-flex gap-2 align-center font-weight-semibold">
                    <span>{{ city.cityName }}</span>
                  </div>
                </td>
                <td>
                  <div class="d-flex gap-2">
                    <span :class="`text-${resolveStatus(city.status).color}`">{{ resolveStatus(city.status).text }}</span>
                    <div
                      v-if="city.status === 'INACTIVE'"
                      class="d-flex gap-2"
                    >
                      <span>-</span>
                      <span
                        class="text-link"
                        @click="buyCity(city.id, city.cityName)"
                      >Купить</span>
                    </div>
                    <div
                      v-else-if="city.status === 'ACTIVE'"
                      class="d-flex gap-2"
                    >
                      <span>-</span>
                      <span
                        class="text-link"
                        @click="disableCity(city.id, city.cityName)"
                      >Отключить</span>
                    </div>
                  </div>
                </td>
              </tr>
            </tbody>
          </VTable>
          <PreloaderCircular
            v-else
            class="pa-4"
          />
        </VCardText>
        <VDivider class="border-0" />

        <VCardText
          v-if="!isPreloader"
          class="d-flex justify-end align-center flex-wrap gap-3 pt-5"
        >
          <div
            v-if="1 === 2"
            class="font-weight-semibold"
          >
            Цена за город: {{ price }} ₸
          </div>
          <VBtn
            color="secondary"
            variant="tonal"
            @click="close"
          >
            Закрыть
          </VBtn>
        </VCardText>
      </VCard>
    </VDialog>
    <ConfirmationDialog
      v-model:isDialogVisible="isConfirmBuyCityDialogOpen"
      :confirmation-msg="`Вы покупаете город ${selectedCityName}?`"
      additional-color="warning"
      @confirm="confirmBuyCity"
    />
    <ConfirmationDialog
      v-model:isDialogVisible="isConfirmDisableCityDialogOpen"
      :confirmation-msg="`Вы хотите отключить ${selectedCityName}?`"
      additional-msg="За город больше не будут списываться деньги с баланса"
      additional-color="warning"
      @confirm="confirmDisableCity"
    />
  </div>
</template>
