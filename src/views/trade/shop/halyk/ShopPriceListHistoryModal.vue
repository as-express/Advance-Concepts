<script lang="ts" setup>
import type { RequestResult } from '@/shared/request'
import PreloaderCircular from '@/views/components/ui/PreloaderCircular.vue'
import senderRequest from '@/shared/request'
import { CDN_URL } from '@/shared/consts'
import DialogCloseBtn from '@core/components/DialogCloseBtn.vue'
import DateFormat from '@/views/components/resolvers/DateFormat.vue'

interface Props {
  shopId: number
}
interface Emit {
  (e: 'close'): void
}
interface ExportData {
  created: string
  filePath: string
}

const props = defineProps<Props>()
const emit = defineEmits<Emit>()

const { sendGet } = senderRequest()

const rows = ref<Array<ExportData>>([])
const isPreloader = ref(false)

const isDialogVisible = ref(true)

const close = () => emit('close')
const currentPage = ref(1)
const totalPages = ref(1)

const fetchList = async () => {
  isPreloader.value = true
  const { requestStatus, data } = <RequestResult>(
    await sendGet('/halyk/shop/price-list/history/get-list', {
      shopId: props.shopId,
      pagination: { currentPage: currentPage.value, perPage: 10 },
    })
  )

  if (requestStatus) {
    isPreloader.value = false
    rows.value = data.list
    totalPages.value = data.pages
  }
}

watch(currentPage, () => {
  console.log(currentPage.value)
  fetchList()
})
fetchList()

const resolveStatus = (status: string) => {
  if (status === 'CREATED') return 'Отправлен'
  if (status === 'PROCESSING') return 'Обрабатывается HALYK'
  return 'Завершен'
}
</script>

<template>
  <div>
    <VDialog v-model="isDialogVisible" scrollable persistent max-width="800">
      <DialogCloseBtn @click="close" />

      <VCard>
        <VCardItem class="pb-5">
          <VCardTitle>Выгрузка XML прайс листов</VCardTitle>
        </VCardItem>
        <div class="px-6">
          <VTable class="table-compact table-border border-0">
            <thead>
              <tr>
                <th class="font-weight-bold text-subtitle-2">Файл</th>
                <th class="font-weight-bold text-subtitle-2">Статус</th>
                <th class="font-weight-bold text-subtitle-2">
                  Общее количество
                </th>
                <th class="font-weight-bold text-subtitle-2">Обработано</th>
                <th class="font-weight-bold text-subtitle-2">Ошибка</th>
                <th class="font-weight-bold text-subtitle-2">Дата</th>
              </tr>
            </thead>
            <tbody class="compact-row">
              <tr v-for="expData in rows" :key="expData.filePath">
                <th>
                  <a :href="`${CDN_URL}${expData.filePath}`" target="_blank">
                    {{ expData.filePath }}
                  </a>
                </th>
                <th>
                  {{ resolveStatus(expData.status) }}
                </th>
                <th>
                  {{
                    expData.totalCount !== null
                      ? expData.totalCount
                      : 'В обработке'
                  }}
                </th>
                <th>
                  {{
                    expData.successCount !== null
                      ? expData.successCount
                      : 'В обработке'
                  }}
                </th>
                <th>
                  {{
                    expData.failCount !== null
                      ? expData.failCount
                      : 'В обработке'
                  }}
                </th>
                <th>
                  <DateFormat :date="expData.createdDate" />
                </th>
              </tr>
            </tbody>
          </VTable>
        </div>

        <div class="w-100" style="height: 48px">
          <PreloaderCircular v-if="isPreloader" class="pa-4" />
        </div>
        <VPagination
          v-model="currentPage"
          size="small"
          :total-visible="5"
          :length="totalPages"
        />
        <VCardText class="d-flex justify-end align-center flex-wrap gap-3 pt-5">
          <VBtn color="secondary" variant="tonal" @click="close">
            {{ $t('pages.words.close') }}
          </VBtn>
        </VCardText>
      </VCard>
    </VDialog>
  </div>
</template>
