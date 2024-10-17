<script lang="ts" setup>
import type { Ref } from 'vue'
import DialogCloseBtn from '@core/components/DialogCloseBtn.vue'
import PreloaderCircular from '@/views/components/ui/PreloaderCircular.vue'
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'
import formatUtils from '@/shared/format.utils'
import InputEditable from '@/views/components/editable/InputEditable.vue'


interface Props {
  shopId: number
  onEdit: (shopId: number, newMargin: string, categoryId: number) => void
  onFocusCategoryMarginTextarea: () => void
  onBlurCategoryMarginTextarea: () => void
  cancelCategoryMarginTextarea: () => void
  isFocusedTextarea: Ref<boolean>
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
  isPreloader.value = true

  const { requestStatus, data } = <RequestResult>(
    await sendGet('shop/all-style-category-margin', {
      shopId: props.shopId,
    })
  )
  if (requestStatus) categoryList.value = data.list

  isPreloader.value = false
}

fetchList()

const close = () => {
  emit('close')
}

const editCategoryMarginTextarea = (shopId: number, newMargin: string, categoryId: number) => {
  props.onEdit(shopId, newMargin, categoryId)
}

const onFocusCategoryMarginTextarea = () => {
  props.onFocusCategoryMarginTextarea()
}

const onBlurCategoryMarginTextarea = () => {
  props.onBlurCategoryMarginTextarea()
}

const cancelCategoryMarginTextarea = () => {
  props.cancelCategoryMarginTextarea()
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
          <VTable v-if="!isPreloader" class="mt-0 border-b-0">        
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
                  <div class="textarea-container" :class="{ focused: props.isFocusedTextarea }">
                    <!-- <div v-if="props.isFocusedTextarea" class="button-group"> -->
                      <!-- <VBtn
                        icon
                        color="default"
                        variant="text"
                        size="x-small"
                        @mousedown.stop="editCategoryMarginTextarea(props.shopId, category.margin, category.id)"
                      >
                        <VIcon color="primary" class="icon">
                          tabler-check
                        </VIcon>
                      </VBtn>
                      <VBtn
                        icon
                        color="default"
                        variant="text"
                        size="x-small"
                        @click="cancelCategoryMarginTextarea"
                      >
                        <VIcon color="error" class="icon">
                          tabler-x
                        </VIcon>
                      </VBtn>
                    </div>
                    <textarea
                      v-model="category.margin"
                      style="text-align: right; resize: none; height: 20px;"
                      class="w-10 text-info mr-1 ml-3"
                      maxlength="3"
                      @focus="onFocusCategoryMarginTextarea"
                      @blur="onBlurCategoryMarginTextarea"
                      @keydown.enter="editCategoryMarginTextarea(props.shopId, category.margin, category.id)"
                    /> -->
                    <InputEditable
                          v-model:value="category.margin"
                          append=" %"
                          field="margin"
                          format="number"
                          api="shop/service-category-margin"
                          :payload="{ shopId: props.shopId, margin: category.margin, categoryId: category.id, service: 'ALL_STYLE' }"
                          not-visible-append-null
                          :disabled="!$can('KaspiShopBot', 'KaspiShop')"
                        />
                    <!-- </div> -->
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

<style scoped>
.textarea-container {
  display: flex;
  align-items: center;
  position: relative;
  transition: margin-left 1s ease;
}

.textarea-container.focused textarea {
  margin-left: -80px;
}
.button-group {
  display: flex;
  gap: 5px;
}
</style>
