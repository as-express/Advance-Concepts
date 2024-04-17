<script lang="ts" setup>
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'
import { useSocketIO } from '@/shared/socket.io'
import { SOCKET_EVENTS } from '@/shared/consts'

const { socket } = useSocketIO()

const {
  sendGet,
} = senderRequest()

interface Ad {
  type: string
  text: string
}

const adList = ref<Ad[]>([])

const fetch = async () => {
  const { requestStatus, data } = <RequestResult> await sendGet('general/media/message/get-list-active', {})

  console.log(requestStatus, data)
  if (requestStatus) {
    const { list } = data

    adList.value = list
  }
}

socket.on(SOCKET_EVENTS.UPDATE_ADS, () => {
  fetch()
})

fetch()
</script>

<template>
  <div :class="adList.length ? 'mb-3' : ''">
    <VAlert
      v-for="(item, key) in adList"
      :key="key"
      density="compact"
      class="d-inline-block text-body-2 mr-2"
      :color="item.type"
      variant="tonal"
    >
      {{ item.text }}
    </VAlert>
  </div>
</template>
