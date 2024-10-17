<script lang="ts" setup>
import DialogCloseBtn from '@core/components/DialogCloseBtn.vue'
import PreloaderCircular from '@/views/components/ui/PreloaderCircular.vue'
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'
import formatUtils from '@/shared/format.utils'
import ConfirmationDialog from '@/views/components/ConfirmationDialog.vue'

interface Props {
  shopId: number
}

const props = defineProps<Props>()
const emit = defineEmits<Emit>()
const { formatNumber } = formatUtils()

const isPreloader = ref(false)
const isDialogVisible = true

const { sendGet, sendPost } = senderRequest()

interface Emit {
  (e: 'close'): void
}

const categoryList = ref([])
const margin = ref()
const selectedCategoryMarginId = ref()

const fetchList = async () => {
  // isPreloader.value = true

  // const { requestStatus, data } = <RequestResult>(
  //   await sendGet('shop/city/get-list', {
  //     id: props.id,
  //   })
  // )
  const data = [
    {
      id: 1,
      categoryName: 'Nam1',
      margin: 10,
    },
    {
      id: 1,
      categoryName: 'Nam2',
      margin: 13,
    },
  ]

  if (true) {
    console.log(data, 'data list')
    if (data) categoryList.value = data.list
  }
  isPreloader.value = false
}

fetchList()

const close = () => {
  emit('close')
}
</script>

<template>
  <div>
    <VDialog v-model="isDialogVisible" scrollable persistent max-width="800">
      <DialogCloseBtn @click="close" />

      <VCard>
        <VCardItem class="pb-5">
          <VCardTitle>Категории</VCardTitle>
        </VCardItem>
        <VDivider />
        <VCardText style="max-height: 350px" class="pa-0">
          <VTable v-if="!isPreloader" class="mt-2 border-b-0">
            <thead>
              <tr class="tr-shop">
                <th class="justify-center">
                  Название
                </th>
                <th>Процент маржы</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="(category, indexCategory) in categoryList"
                :key="indexCategory"
              >
                <td class="pl-6">
                  <div
                    class="d-flex gap-2 align-center font-weight-semibold"
                  >
                    <span>
                      {{ category.categoryName }}
                    </span>
                  </div>
                </td>
                <td>
                  <div class="d-flex gap-2">
                    <div class="d-flex gap-2">
                      <span>-</span>
                      <span
                        class="text-link"
                      >
                        Купить
                      </span>
                    </div>
                    <div
                      class="d-flex gap-2"
                    >
                      <span>-</span>
                      <span
                        class="text-link"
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
      </VCard>
    </VDialog>
  </div>
</template>

<style scoped></style>
