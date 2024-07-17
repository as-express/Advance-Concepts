<script setup lang="ts">
import {
  IKaspiReviewOrder,
  MessageStatus,
  MessageTransport,
} from '@/shared/kaspi-reviews/interfaces'


const props = defineProps<{
  message: IKaspiReviewOrder;
}>();

const message = props.message;

const getTransportColor = (color: MessageTransport) => {
  switch (color) {
    case MessageTransport.WHATSAPP:
      return '#25D366';
    default:
      return 'info';
  }
};
</script>

<template>
  <div class="px-4">
    <div class="d-flex align-center gap-3">
      <VAvatar
        size="40"
        variant="outlined"
        :color="message.status === MessageStatus.SENT ? 'secondary' : 'primary'"
      >
        <VIcon icon="tabler-user" />
      </VAvatar>

      <div class="d-flex flex-column justify-center">
        <div class="font-weight-bold">
          {{ message.customerName }} {{ message.customerLastName }}
        </div>
        <BaseFormatDate
          v-if="message?.sentDate"
          class="text-sm text-secondary"
          :date="message.sentDate"
        />
      </div>
    </div>
    <p class="mb-0 mt-2 font-weight-medium">
      {{ message.text }}
    </p>

    <div class="mt-2 d-flex gap-2">
      <VChip
        size="x-small"
        rounded="0"
        v-if="message?.transport"
        :color="getTransportColor(message.transport)"
      >
        {{ message.transport }}
      </VChip>
      <VChip size="x-small" rounded="0" v-if="!message?.sentDate" color="info">
        В очереди
      </VChip>
    </div>
  </div>
</template>
