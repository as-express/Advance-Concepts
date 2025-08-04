<script lang="ts" setup>
import { VForm } from 'vuetify/components'
import AddShopIgnoreBrandsModal from './AddShopIgnoreBrandsModal.vue'
import RemoveShopIgnoreBrands from './RemoveShopIgnoreBrands.vue'
import DialogCloseBtn from '@core/components/DialogCloseBtn.vue'
import PreloaderCircular from '@/views/components/ui/PreloaderCircular.vue'
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'
import { requiredValidator } from '@validators'

const props = defineProps<Props>()
const emit = defineEmits<Emit>()
interface Props {
  id: number
}

const isPreloader = ref(false)
const isPreloaderForm = ref(false)
const isDialogVisible = true
const isFormValid = ref(false)
const refForm = ref<VForm>()
const merchantId = ref('')
const selectedMerchantId = ref('')
const isOpenAddBrandModal = ref(false)
const isOpenRemoveBrandModal = ref(false)
const brandList = ref([])
const { sendGet, sendPost } = senderRequest()

interface Emit {
  (e: 'close'): void
  (e: 'update', count: number): void
}

const close = () => {
  emit('close')
}

const list = ref([])

const fetchList = async () => {
  isPreloader.value = true

  const { requestStatus, data } = <RequestResult>(
    await sendGet('shop/get-list-ignore', {
      id: props.id,
    })
  )

  if (requestStatus) list.value = data.list

  isPreloader.value = false
}

fetchList()

const sendForm = async () => {
  isPreloaderForm.value = true

  const { requestStatus } = <RequestResult>(
    await sendPost('shop/add-ignore-shop', {
      shopId: props.id,
      merchantId: merchantId.value,
    })
  )

  if (requestStatus) {
    merchantId.value = ''
    await fetchList()

    emit('update', 1)
  }

  isPreloaderForm.value = false
}

const onSubmit = () => {
  refForm.value?.validate().then(async ({ valid }) => {
    if (valid) await sendForm()
  })
}

const fetchDelete = async (id: number) => {
  const { requestStatus } = <RequestResult>(
    await sendPost('shop/delete-ignore-shop', {
      id,
      shopId: props.id,
    })
  )

  if (requestStatus) {
    await fetchList()
    emit('update', -1)
  }
}

const openAddDialog = async (brands, merchantId) => {
  isOpenAddBrandModal.value = true
  brandList.value = brands || []
  selectedMerchantId.value = merchantId || ''
}

const openRemoveDialog = async (brands) => {
  isOpenRemoveBrandModal.value = true
  brandList.value = brands || []
}
</script>

<template>
  <div>
    <VDialog v-model="isDialogVisible" scrollable persistent max-width="800">
      <DialogCloseBtn @click="close" />

      <VCard>
        <VCardItem class="pb-5">
          <VCardTitle>Не обгонять магазины</VCardTitle>
        </VCardItem>
        <VDivider />
        <VCardText>
          <VForm ref="refForm" v-model="isFormValid" @submit.prevent="onSubmit">
            <VTextField
              v-model="merchantId"
              label="ID"
              hint="Укажите ID магазина на KASPI"
              persistent-hint
              :rules="[requiredValidator]"
            />
            <div class="text-right">
              <VBtn size="small" class="mt-4" type="submit"> Добавить </VBtn>
            </div>
          </VForm>
        </VCardText>
        <VCardText class="pa-0" style="max-height: 350px">
          <div
            v-if="!isPreloader && list.length === 0"
            class="text-center text-warning mb-5"
          >
            Список магазинов пуст
          </div>
          <VTable
            v-else-if="!isPreloader"
            class="table-border"
            style="border-bottom: 0"
          >
            <thead>
              <th>Название</th>
              <th>ID</th>
              <th v-if="props.id === 3618">Бренды</th>
              <th>Действие</th>
            </thead>
            <tbody class="text-center">
              <tr v-for="(shop, key) in list" :key="key">
                <td>{{ shop.shopName }}</td>
                <td>{{ shop.merchantId }}</td>
                <th
                  v-if="props.id === 3618"
                  class="justify-center align-center"
                >
                  {{
                    shop.brands.length === 0
                      ? 'Все бренды'
                      : shop.brands.map((b) => b.brandName).join(', ')
                  }}
                </th>
                <td>
                  <div v-if="props.id === 3618">
                    <a
                      class="text-link"
                      @click="openAddDialog(shop.brands, shop.merchantId)"
                      >Добавить бренд</a
                    ><br />
                    <a class="text-link" @click="openRemoveDialog(shop.brands)"
                      >Изменить бренды</a
                    ><br />
                    <a class="text-link" @click="fetchDelete(shop.id)"
                      >Удалить магазин</a
                    >
                  </div>
                  <div v-else>
                    <a class="text-link" @click="fetchDelete(shop.id)"
                      >Удалить магазин</a
                    >
                  </div>
                </td>
              </tr>
            </tbody>
          </VTable>
          <PreloaderCircular v-else />
        </VCardText>
        <VDivider />
        <VCardText v-if="!isPreloader" class="d-flex justify-end align-center">
          <VBtn color="secondary" variant="tonal" @click="close">
            Закрыть
          </VBtn>
        </VCardText>
      </VCard>
    </VDialog>
    <AddShopIgnoreBrandsModal
      v-if="isOpenAddBrandModal"
      :shopId="props.id"
      :merchantId="selectedMerchantId"
      :brands="brandList"
      @update:list="fetchList"
      @close="isOpenAddBrandModal = false"
    />
    <RemoveShopIgnoreBrands
      v-if="isOpenRemoveBrandModal"
      :brands="brandList"
      @close="isOpenRemoveBrandModal = false"
      @update:list="fetchList"
    />
  </div>
</template>
