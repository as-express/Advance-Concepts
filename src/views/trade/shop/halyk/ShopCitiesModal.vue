<script lang="ts" setup>
import DialogCloseBtn from '@core/components/DialogCloseBtn.vue'
import PreloaderCircular from '@/views/components/ui/PreloaderCircular.vue'
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'
import ConfirmationDialog from '@/views/components/ConfirmationDialog.vue'

const props = defineProps<Props>()
const emit = defineEmits<Emit>()

interface Props {
  id: number
}

const isConfirmBuyCityDialogOpen = ref(false)
const isConfirmDisableCityDialogOpen = ref(false)
const isPreloader = ref(false)
const isDialogVisible = true
const isConfirmChangeMainCityDialogOpen = ref(false)
const cityStatus = ref()

const { sendGet, sendPost } = senderRequest()

interface Emit {
  (e: 'close'): void
  (e: 'boughtCities'): void
  (e: 'changeBoughtCities', data: boolean): void
}

const cityList = ref([])
const price = ref()
const selectedCityName = ref('')
const selectedCityId = ref()
const isPreloaderSendBatch = ref(false)
const selectedShopId = ref()
const selectedDirCityId = ref()

const fetchList = async () => {
  isPreloader.value = true

  const { requestStatus, data } = <RequestResult>(
    await sendGet('halyk/shop/city/get-list', {
      id: props.id,
    })
  )

  if (requestStatus) {
    if (data.list) cityList.value = data.list
    price.value = data.price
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
  cityStatus.value = 'ACTIVE'
}

const disableCity = async (shopCityId: number, cityName: string) => {
  isConfirmDisableCityDialogOpen.value = true
  selectedCityId.value = shopCityId
  selectedCityName.value = cityName
  cityStatus.value = 'INACTIVE'
}

const confirmBuyCity = async (isConfirm: boolean) => {
  if (!isConfirm) return

  const { requestStatus } = <RequestResult>(
    await sendPost('halyk/shop/city/change-status', {
      id: selectedCityId.value,
      shopId: props.id,
      status: cityStatus.value,
    })
  )

  if (requestStatus) {
    await fetchList()
    emit('changeBoughtCities', true)
  }
}

const confirmDisableCity = async (isConfirm: boolean) => {
  if (!isConfirm) return

  const { requestStatus } = <RequestResult>(
    await sendPost('halyk/shop/city/change-status', {
      id: selectedCityId.value,
      shopId: props.id,
      status: cityStatus.value,
    })
  )

  if (requestStatus) {
    await fetchList()
    emit('changeBoughtCities', false)
  }
}

const changeMainCity = async (
  dirCityId: string,
  cityName: string,
  shopId: number,
) => {
  selectedCityName.value = cityName
  selectedShopId.value = shopId
  selectedDirCityId.value = dirCityId

  isConfirmChangeMainCityDialogOpen.value = true
}

const confirmChangeMainCity = async () => {
  const { requestStatus } = <RequestResult>(
    await sendPost('halyk/shop/change-main-city', {
      id: props.id,
      mainCityId: selectedDirCityId.value,
    })
  )

  isConfirmChangeMainCityDialogOpen.value = false

  if (requestStatus) await fetchList()
}

const resolveStatus = (status: string) => {
  if (status === 'ACTIVE') return { text: 'Куплен', color: 'success' }

  return { text: 'Неактивен', color: 'secondary' }
}

const batchEnableCity = async () => {
  const citiesToBuy = cityList.value
    .filter((city) => city.status === 'INACTIVE')
    .map((city) => city.id)

  isPreloaderSendBatch.value = true

  const { requestStatus } = <RequestResult>(
    await sendPost('/halyk/shop/city/batch-buy-cities', {
      ids: citiesToBuy,
      shopId: props.id,
    })
  )

  if (requestStatus) {
    isPreloaderSendBatch.value = false
    await fetchList()
    emit('boughtCities')
  }
}
</script>

<template>
  <div>
    <VDialog v-model="isDialogVisible" scrollable persistent max-width="800">
      <DialogCloseBtn @click="close" />

      <VCard>
        <VCardItem class="pb-5">
          <VCardTitle>Ваши города</VCardTitle>
        </VCardItem>
        <VDivider />
        <VCardText style="max-height: 350px" class="pa-0">
          <div class="text-sm d-flex gap-2 flex-column pa-6">
            <div class="mt-1 font-weight-semibold text-secondary">
              Цена за 1 город: 5 000 ₸
            </div>

            <div class="text-warning mt-1">
              Если Вы хотите купить город которого нет в списке, добавьте точку
              продаж в кабинете KASPI
            </div>
            <div class="text-warning">
              Чтобы сменить основной город, нажмите на город который хотите
              сделать основным
            </div>
            <VBtn
              v-if="
                cityList.filter((city) => city.status === 'INACTIVE').length > 0
              "
              size="small"
              class="w-max"
              :disabled="isPreloaderSendBatch"
              @click="batchEnableCity"
            >
              <VProgressCircular
                v-if="isPreloaderSendBatch"
                :disabled="isPreloaderSendBatch"
                color="primary"
              />
              Включить все города
            </VBtn>
          </div>
          <VTable v-if="!isPreloader" class="mt-2 border-b-0">
            <thead>
              <tr class="tr-shop">
                <th class="pl-6">Название</th>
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
                  <VHover v-slot="{ isHovering, props }">
                    <div
                      v-bind="props"
                      :class="[
                        'd-flex gap-2 align-center font-weight-semibold',
                      ]"
                    >
                      <span v-if="city.isMainCity">
                        {{ city.cityName }}
                        <span class="text-success"> (основной город) </span>
                      </span>
                      <span
                        v-else
                        @click="
                          changeMainCity(
                            city.cityId,
                            city.cityName,
                            city.shopId,
                          )
                        "
                        :class="[
                          { 'hover-css': isHovering },
                          { 'text-success': isHovering },
                        ]"
                        >{{ city.cityName }}
                      </span>
                    </div>
                  </VHover>
                </td>
                <td>
                  <div class="d-flex gap-2">
                    <span :class="`text-${resolveStatus(city.status).color}`">{{
                      resolveStatus(city.status).text
                    }}</span>
                    <div v-if="city.status === 'INACTIVE'" class="d-flex gap-2">
                      <span>-</span>
                      <span
                        class="text-link"
                        @click="buyCity(city.id, city.cityName)"
                      >
                        Купить
                      </span>
                    </div>
                    <div
                      v-else-if="city.status === 'ACTIVE'"
                      class="d-flex gap-2"
                    >
                      <span>-</span>
                      <span
                        class="text-link"
                        @click="disableCity(city.id, city.cityName)"
                      >
                        Отключить
                      </span>
                    </div>
                  </div>
                </td>
              </tr>
            </tbody>
          </VTable>
          <PreloaderCircular v-else class="pa-4" />
        </VCardText>
        <VDivider class="border-0" />

        <VCardText
          v-if="!isPreloader"
          class="d-flex justify-end align-center flex-wrap gap-3 pt-5"
        >
          <div v-if="1 === 2" class="font-weight-semibold">
            Цена за город: {{ price }} ₸
          </div>
          <VBtn color="secondary" variant="tonal" @click="close">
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
    <ConfirmationDialog
      v-model:isDialogVisible="isConfirmChangeMainCityDialogOpen"
      :confirmation-msg="`Вы уверены что хотите сделать город '${selectedCityName}' основным городом?`"
      additional-msg="Все не купленные города ставят цену по основному городу"
      additional-color="warning"
      @confirm="confirmChangeMainCity"
    />
  </div>
</template>

<style scoped>
.hover-css {
  cursor: pointer;
  transition: 0.5s;
}
</style>
