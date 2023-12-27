<script lang="ts" setup>
import type { RequestResult } from '@/plugins/request'
import senderRequest from '@/plugins/request'
import formatUtils from '@/plugins/format.utils'
import DialogCloseBtn from '@core/components/DialogCloseBtn.vue'
import TableAvatar from '@/views/components/table/TableAvatar.vue'

interface Props {
  id: number
}
const props = defineProps<Props>()

const emit = defineEmits<Emit>()

interface Emit {
  (e: 'close'): void
}
const { formatDate } = formatUtils()

const isDialogVisible = ref(true)
const isPreloader = ref(true)

const {
  sendGet,
} = senderRequest()

const commentList = ref([])

const fetch = async () => {
  const res = <RequestResult> await sendGet('control/partner/get-list-comment', { id: props.id })
  if (res.requestStatus) {
    const { list } = res.data

    commentList.value = list
  }
  isPreloader.value = false
}

fetch()

const close = () => {
  emit('close')
}
</script>

<template>
  <VDialog
    v-model="isDialogVisible"
    scrollable
    persistent
    max-width="350"
  >
    <DialogCloseBtn @click="close" />

    <VCard>
      <VCardItem class="pb-5">
        <VCardTitle>Комментарии</VCardTitle>
      </VCardItem>

      <VDivider />
      <div
        v-if="!isPreloader && commentList.length !== 0"
        style="height: 360px; overflow-y:auto"
        class="w-100 position-relative"
      >
        <div
          v-for="(comment, index) in commentList"
          :key="index"
          class="w-100"
        >
          <VDivider v-if="index !== 0" />
          <div
            class="d-flex align-center pt-4 pb-4 pl-4 pr-4"
          >
            <TableAvatar :img="comment.user.avatar" />
            <div>
              <div class="d-flex align-center">
                <span class="mr-1 text-sm">{{ comment.user.name }}</span>
                <span class="text-disabled text-sm">({{ formatDate(comment.created) }})</span>
              </div>
              <div
                class="font-weight-semibold text-wrap pr-4 text-sm mt-1"
              >
                {{ comment.text }}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div
        v-else-if="isPreloader"
        class="d-flex align-center justify-center pa-8"
      >
        <VProgressCircular
          rounded
          indeterminate
          color="primary"
          :height="10"
          :model-value="75"
        />
      </div>
      <div
        v-else
        class="pa-8"
      >
        <span class="text-disabled">Комментарии отсутствуют</span>
      </div>

      <VDivider />

      <VCardText class="d-flex justify-end flex-wrap gap-3 pt-5">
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
</template>
