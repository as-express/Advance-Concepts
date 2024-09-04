<script setup lang="ts">
import {
  IKaspiReviewOrder,
  MessageStatus,
  MessageTransport,
} from '@/shared/kaspi-reviews/interfaces'
import BaseFormatDate from '@/views/components/ui/BaseFormatDate.vue'

const props = defineProps<{
  message: IKaspiReviewOrder
}>()

const resolveStatus = (status: string) => {
  if (status === 'COMPLETED')
    return { text: 'Выдан', color: 'success' }

  if (status === 'CANCELLED')
    return { text: 'Отменен', color: 'secondary' }

  if (status === 'ACCEPTED_BY_MERCHANT')
    return { text: 'Принят', color: 'info' }

  if (status === 'APPROVED_BY_BANK')
    return { text: 'В обработке', color: 'warning' }

  return { text: status, color: 'info' }
}

const message = props.message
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
    <p
      class="mb-0 mt-2 font-weight-medium"
      v-html="message.text.replace(/%0A/g, '<br>')"
    ></p>
    <VTooltip location="top" transition="scale-transition" activator="parent">
      Ссылка открывается только с приложения Kaspi
    </VTooltip>
    <div class="mt-2 d-flex gap-2">
      <VChip size="small" rounded v-if="!message?.sentDate" color="info">
        В очереди
      </VChip>
      <VChip
        size="small"
        rounded
        :text="resolveStatus(message.orderStatus).text"
        :color="resolveStatus(message.orderStatus).color"
      >
        
      </VChip>

    </div>
    <div v-if="message?.reviews?.length > 0" class="auth-bg mt-2 pa-4">
      <div v-if="message.reviews.length > 1" class="font-weight-bold">
        Отзывы на данный заказ
      </div>
      <div v-else class="font-weight-bold">Отзыв на данный заказ</div>
      <div
        v-for="review in message.reviews"
        class="d-flex flex-column auth-default pa-4 rounded mt-2"
      >
        <div class="d-flex justify-start align-center gap-10 mb-2">
          <VRating v-model="review.rating" size="x-small" />
          <a :href="review.productLink" target="_blank">Ссылка на товар</a>
        </div>
        <div v-if="review.text" class="font-weight-medium">
          {{ review.text }}
        </div>
        <div v-else class="font-weight-medium text-info">
          Оценка оставлена без комментария
        </div>
      </div>
    </div>
  </div>
</template>
