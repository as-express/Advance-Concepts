<script setup lang="ts">
import debounce from 'lodash.debounce'
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'
import ConfirmationDialog from '@/views/components/ConfirmationDialog.vue'
import notFoundImage from '@/assets/images/illustrations/sitting-man-with-laptop.png'
import TableAvatar from '@/views/components/table/TableAvatar.vue'
import formatUtils from '@/shared/format.utils'
import { getPaginationData, getTableParams } from '@/shared/table/service'
import LeftoverInfo from '@/views/trade/integration/leftover/components/LeftoverInfo.vue'
import { TABLE_MODULE } from '@/shared/table/consts'
import PreloaderCircular from '@/views/components/ui/PreloaderCircular.vue'
import { CDN_URL } from '@/shared/consts'
import InputEditable from '@/views/components/editable/InputEditable.vue'
import ShopMarginConfig from '@/views/trade/shop/ShopMarginConfig.vue'

const { formatNumber } = formatUtils()

const moduleName = TABLE_MODULE.LEFTOVER

const isConfirmDeleteDialogOpen = ref(false)

const isFirstLoadCompleted = ref(false)
const isPreloader = ref(true)
const totalRows = ref(0)
const totalPages = ref(1)
const rows = ref([])

const {
  sendGet,
  sendPost,
} = senderRequest()

const tableParams = reactive(getTableParams(moduleName, {}))

const fetchRows = async () => {
  isPreloader.value = true

  const { requestStatus, data } = <RequestResult> await sendGet('leftover/get-list', tableParams)
  if (requestStatus) {
    rows.value = data.list
    totalPages.value = data.pages !== 0 ? data.pages : 1
    totalRows.value = data.total
  }
  isPreloader.value = false
  isFirstLoadCompleted.value = true
}

watchEffect(fetchRows)

watchEffect(() => {
  if (tableParams.pagination.currentPage > totalPages.value)
    tableParams.pagination.currentPage = totalPages.value
})

const paginationData = computed(() => {
  return getPaginationData(rows.value.length, tableParams.pagination.currentPage, tableParams.pagination.perPage, totalRows.value)
})

const selectedId = ref(0)

const deleteEntity = (id: number) => {
  selectedId.value = id
  isConfirmDeleteDialogOpen.value = true
}

const deleteConfirm = async (confirm: boolean) => {
  if (!confirm) {
    selectedId.value = 0

    return
  }

  const res = <RequestResult> await sendPost('leftover/delete', {
    id: selectedId.value,
  })

  if (res.requestStatus)
    fetchRows()
}

const searchQuery = ref(tableParams.search)

const onSearch = debounce(e => {
  tableParams.search = e.target.value
}, 500)

const resolveType = (type: string) => {
  if (type === 'file')
    return { icon: 'file', text: 'Файл', textLink: 'Смотреть файл' }

  return { icon: 'link', text: 'Ссылка', textLink: 'Перейти' }
}

const resolveMarginType = (type: string) => {
  if (type === 'marginPercent')
    return { text: 'Маржа в процентах', color: 'success', icon: 'percentage', suffix: '%' }
  if (type === 'markupPercent')
    return { text: 'Наценка в процентах', color: 'info', icon: 'percentage', suffix: '%' }

  return { text: 'Наценка в деньгах', color: 'warning', icon: 'cash', suffix: '₸' }
}
</script>

<template>
  <section v-if="isFirstLoadCompleted">
    <div
      v-if="totalRows === 0"
      class="justify-center h-100 align-center"
    >
      <div class="text-center mt-8 flex flex-col items-center justify-center">
        <img
          class="w-72"
          :src="notFoundImage"
          height="200"
        >
        <h2 class="mt-2">
          Источники остатков отсутствуют
        </h2>
        <h3>
          Но это легко исправить 😉
        </h3>
        <p class="mt-2">
          Это может быть прайс поставщика, 1C, Мой склад и т.д
        </p>
        <VBtn
          prepend-icon="tabler-plus"
          class="mt-4"
          variant="tonal"
          :to="{ name: 'trade-leftover-form-id', params: { id: 'new' } }"
        >
          Добавить источник
        </VBtn>
      </div>
    </div>
    <VRow v-else>
      <VCol cols="12">
        <VCard title="Источники остатков">
          <VDivider />
          <VCardText class="d-flex flex-wrap gap-4">
            <VResponsive
              min-width="250"
            >
              <VTextField
                v-model="searchQuery"
                prepend-inner-icon="tabler-search"
                placeholder="Поиск по названию"
                clearable
                @input="onSearch"
              />
            </VResponsive>
            <VSpacer />
            <VBtn
              prepend-icon="tabler-plus"
              variant="outlined"
              color="success"
              :to="{ name: 'trade-leftover-form-id', params: { id: 'new' } }"
            >
              Добавить
            </VBtn>
          </VCardText>
        </VCard>
      </VCol>
      <VCol
        v-if="!isPreloader"
        cols="12"
      >
        <VRow>
          <VCol
            v-for="row in rows"
            :key="row.id"
            cols="12"
            md="12"
          >
            <VCard>
              <VCardText class="border-b">
                <div class="d-flex justify-space-between align-center">
                  <div
                    class="d-flex align-center"
                  >
                    <TableAvatar
                      :icon="resolveType(row.type).icon"
                    />
                    <div class="d-flex flex-column">
                      <span class="font-weight-semibold">{{ row.name }}</span>
                      <span class="text-sm text-secondary">ID: {{ row.id }}</span>
                    </div>
                  </div>
                  <div>
                    <VBtn
                      icon
                      size="x-small"
                      variant="plain"
                      color="default"
                      @click="deleteEntity(row.id)"
                    >
                      <VIcon
                        size="22"
                        icon="tabler-trash"
                      />
                    </VBtn>
                  </div>
                </div>
              </VCardText>

              <div class="position-relative">
                <div
                  class="d-flex flex-wrap"
                >
                  <div class="shopConfig">
                    <LeftoverInfo
                      :leftover="row"
                    />
                  </div>
                  <VDivider vertical />
                  <div class="shopConfig">
                    <VCardText>
                      <div class="font-weight-semibold">
                        Настройки прайса
                      </div>
                      <p class="text-sm pt-1 text-warning">
                        Наведите на иконку, чтобы увидеть подсказку
                      </p>
                      <VTimeline
                        align="start"
                        justify="center"
                        truncate-line="both"
                        density="compact"
                      >
                        <VTimelineItem
                          size="x-small"
                          fill-dot
                        >
                          <template #icon>
                            <div class="v-timeline-avatar-wrapper rounded-circle">
                              <VAvatar size="x-small">
                                <VIcon
                                  size="16"
                                  :icon="`tabler-${resolveType(row.type).icon}`"
                                  color="secondary"
                                />
                              </VAvatar>
                            </div>
                          </template>

                          <div class="d-flex justify-space-between text-subtitle-2">
                            <span class="font-weight-regular">
                              {{ resolveType(row.type).text }}
                            </span>
                            <a
                              class="text-link"
                              target="_blank"
                              :href="`${row.type === 'file' ? CDN_URL : ''}${row.link}`"
                            >{{ resolveType(row.type).textLink }}</a>
                          </div>
                        </VTimelineItem>
                        <VTimelineItem
                          size="x-small"
                          fill-dot
                        >
                          <template #icon>
                            <div class="v-timeline-avatar-wrapper rounded-circle">
                              <VAvatar size="x-small">
                                <VIcon
                                  size="16"
                                  icon="tabler-arrow-down"
                                  color="secondary"
                                />
                              </VAvatar>
                              <VTooltip
                                location="top"
                                transition="scale-transition"
                                activator="parent"
                              >
                                Товары дешевле проигнорированы
                              </VTooltip>
                            </div>
                          </template>

                          <div class="d-flex justify-space-between text-subtitle-2">
                            <span class="font-weight-regular">
                              Самая дешевая цена
                            </span>
                            <span>{{ formatNumber(row.minPrice) }} ₸</span>
                          </div>
                        </VTimelineItem>
                        <VTimelineItem
                          size="x-small"
                          fill-dot
                        >
                          <template #icon>
                            <div class="v-timeline-avatar-wrapper rounded-circle">
                              <VAvatar size="x-small">
                                <VIcon
                                  size="16"
                                  icon="tabler-arrow-up"
                                  color="secondary"
                                />
                              </VAvatar>
                              <VTooltip
                                location="top"
                                transition="scale-transition"
                                activator="parent"
                              >
                                Товары дороже проигнорированы
                              </VTooltip>
                            </div>
                          </template>

                          <div class="d-flex justify-space-between text-subtitle-2">
                            <span class="font-weight-regular">
                              Самая дорогая цена
                            </span>
                            <span>{{ formatNumber(row.maxPrice) }} ₸</span>
                          </div>
                        </VTimelineItem>
                        <VTimelineItem
                          size="x-small"
                          fill-dot
                        >
                          <template #icon>
                            <div class="v-timeline-avatar-wrapper rounded-circle">
                              <VAvatar size="x-small">
                                <VIcon
                                  size="16"
                                  icon="tabler-circle"
                                  color="secondary"
                                />
                              </VAvatar>
                              <VTooltip
                                location="top"
                                transition="scale-transition"
                                activator="parent"
                              >
                                Товары с наличием менее указанного проигнорированы
                              </VTooltip>
                            </div>
                          </template>

                          <div class="d-flex justify-space-between text-subtitle-2">
                            <span class="font-weight-regular">
                              Минимальное наличие
                            </span>
                            <span v-if="row.minQuantity > 0">{{ formatNumber(row.minQuantity) }} шт</span>
                            <span
                              v-else
                              class="text-disabled"
                            >Не указано</span>
                          </div>
                        </VTimelineItem>
                        <VTimelineItem
                          size="x-small"
                          fill-dot
                        >
                          <template #icon>
                            <div class="v-timeline-avatar-wrapper rounded-circle">
                              <VAvatar size="x-small">
                                <VIcon
                                  size="16"
                                  icon="tabler-circle"
                                  color="secondary"
                                />
                              </VAvatar>
                              <VTooltip
                                location="top"
                                transition="scale-transition"
                                activator="parent"
                              >
                                На товар где нет индивидуального предзаказа, будет выставлено данное значение
                              </VTooltip>
                            </div>
                          </template>

                          <div class="d-flex justify-space-between text-subtitle-2">
                            <span class="font-weight-regular">
                              Общий предзаказ
                            </span>
                            <InputEditable
                              v-model:value="row.preOrder"
                              append=" д."
                              field="preOrder"
                              format="number"
                              api="leftover/update-field"
                              :payload="{ id: row.id }"
                              not-visible-append-null
                            />
                          </div>
                        </VTimelineItem>
                      </VTimeline>
                    </VCardText>
                  </div>
                  <VDivider vertical />
                  <div class="shopConfig">
                    <VCardText>
                      <div class="font-weight-semibold">
                        Правила публикации
                      </div>
                      <p class="text-sm pt-1 text-warning">
                        &nbsp;
                      </p>
                      <div
                        v-for="(rule, indexRule) in row.rule"
                        :key="indexRule"
                        class="text-sm"
                      >
                        <span class="font-weight-semibold">{{ rule.shopName }}</span> ({{ rule.cityName }}) - {{ rule.pointName }}
                      </div>
                      <div
                        v-if="row.dottedPoints"
                        class="text-sm mt-2 text-secondary"
                      >
                        Для каждой точки продаж свои настройки в прайсе
                      </div>
                    </VCardText>
                  </div>
                </div>
              </div>
              <ShopMarginConfig
                :id="row.id"
                type="leftover"
                always-enable
                use-margin
                :margin="row.margin"
                :margin-type="row.marginType"
              />
            </VCard>
          </VCol>
          <VCol cols="12">
            <div class="d-flex align-center justify-space-between px-5">
              <span class="text-sm text-disabled">
                {{ paginationData }}
              </span>

              <VPagination
                v-model="tableParams.pagination.currentPage"
                size="small"
                :total-visible="5"
                :length="totalPages"
              />
            </div>
          </VCol>
        </VRow>
      </VCol>
      <VCol
        v-else
        cols="12"
      >
        <div
          class="text-center pa-10"
        >
          <VProgressCircular
            indeterminate
            color="primary"
          />
        </div>
      </VCol>
    </VRow>
    <ConfirmationDialog
      v-model:isDialogVisible="isConfirmDeleteDialogOpen"
      :confirmation-msg="`${'Удалить источник остатков'}?`"
      additional-msg="Все товары в данном прайсе будут<br>сняты с продажи"
      additional-color="error"
      @confirm="deleteConfirm"
    />
  </section>
  <div v-else>
    <PreloaderCircular
      class="mt-8"
    />
  </div>
</template>

<style lang="scss">
.v-timeline-avatar-wrapper {
  background-color: rgb(var(--v-theme-background));
}
.v-timeline--vertical.v-timeline {
  grid-row-gap: 14px;
}

.shopConfig {
  flex: 1 1 300px;
}
</style>

<route lang="yaml">
meta:
  action: LeftoverForm
  subject: Leftover
</route>

