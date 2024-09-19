<script lang="ts" setup>
import { VForm } from 'vuetify/components'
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

const {
  sendGet,
  sendPost,
} = senderRequest()

interface Emit {
  (e: 'close'): void
}

const close = () => {
  emit('close')
}

const list = ref([])

const fetchList = async () => {
  isPreloader.value = true

  const { requestStatus, data } = <RequestResult> await sendGet('shop/get-list-ignore', {
    id: props.id,
  })

  if (requestStatus)
    list.value = data.list

  isPreloader.value = false
}

fetchList()

const sendForm = async () => {
  isPreloaderForm.value = true

  const { requestStatus } = <RequestResult> await sendPost('shop/add-ignore-shop', {
    shopId: props.id,
    merchantId: merchantId.value,
  })

  if (requestStatus) {
    merchantId.value = ''
    await fetchList()
  }

  isPreloaderForm.value = false
}

const onSubmit = () => {
  refForm.value?.validate().then(async ({ valid }) => {
    if (valid)
      await sendForm()
  })
}

const fetchDelete = async (id: number) => {
  const { requestStatus, data } = <RequestResult> await sendPost('shop/delete-ignore-shop', {
    id,
    shopId: props.id,
  })

  if (requestStatus)
    await fetchList()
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
          <VCardTitle>Не обгонять магазины</VCardTitle>
        </VCardItem>
        <VDivider />
        <VCardText>
          <VForm
            ref="refForm"
            v-model="isFormValid"
            @submit.prevent="onSubmit"
          >
            <VTextField
              v-model="merchantId"
              label="ID"
              hint="Укажите ID магазина на KASPI"
              persistent-hint
              :rules="[requiredValidator]"
            />
            <div class="text-right">
              <VBtn
                size="small"
                class="mt-4"
                type="submit"
              >
                Добавить
              </VBtn>
            </div>
          </VForm>
        </VCardText>
        <VCardText
          class="pa-0"
          style="max-height: 350px;"
        >
          <div
            v-if="!isPreloader && list.length === 0"
            class="text-center text-warning mb-5"
          >
            Список магазинов пуст
          </div>
          <VTable
            v-else-if="!isPreloader"
            class="table-border"
            style="border-bottom:0;"
          >
            <thead>
              <th>Название</th>
              <th>ID</th>
              <th>Действие</th>
            </thead>
            <tbody class="text-center">
              <tr
                v-for="(shop, key) in list"
                :key="key"
              >
                <td>{{ shop.shopName }}</td>
                <td>{{ shop.merchantId }}</td>
                <td>
                  <a
                    class="text-link"
                    @click="fetchDelete(shop.id)"
                  >Удалить</a>
                </td>
              </tr>
            </tbody>
          </VTable>
          <PreloaderCircular v-else />
        </VCardText>
        <VDivider />
        <VCardText
          v-if="!isPreloader"
          class="d-flex justify-end align-center"
        >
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
  </div>
</template>
