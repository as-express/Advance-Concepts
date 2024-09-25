<script lang="ts" setup>
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'

interface Props {
  id: number
}
const props = defineProps<Props>()

const emit = defineEmits<Emit>()

interface Emit {
  (e: 'update'): void
}

const {
  sendPost,
} = senderRequest()

const unFreezing = async (id: number) => {
  const res = <RequestResult> await sendPost('shop/freeze', {
    id,
    isFreezing: false,
  })

  if (res.requestStatus)
    emit('update')
}
</script>

<template>
  <div
    class="position-absolute w-100 h-100 d-flex flex-column align-center justify-center gap-6"
    style="z-index:1"
  >
    <div class="text-center">
      <h2>Магазин заморожен</h2>
      <div class="mt-2">
        <div class="mt-2 text-sm">
          Оплата за данный магазин и города не списывается.<br>
          Активируйте когда потребуется.
        </div>
      </div>
    </div>
    <div class="d-flex align-center gap-4">
      <VBtn
        variant="outlined"
        color="success"
        @click="unFreezing(props.id)"
      >
        Активировать
      </VBtn>
    </div>
  </div>
</template>
