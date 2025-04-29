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
  if (status === 'COMPLETED') return { text: 'Выдан', color: 'success' }

  if (status === 'CANCELLED') return { text: 'Отменен', color: 'error' }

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
    <div class="d-flex align-center gap-2 text-sm text-secondary mt-3">
      <VIcon icon="tabler-receipt" size="18" class="text-primary" />
      <b>Заказ:</b> {{ message.code }}

      <VIcon icon="tabler-phone" size="18" class="text-primary" />
      <b>Телефон:</b> {{ message.customerCellPhone }}
    </div>
    <p
      class="auth-bg mt-2 pa-3 font-weight-medium rounded-lg"
      v-html="message.text.replace(/%0A/g, '<br>').replace(/\n/g, '<br>')"
    ></p>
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
    <div
      v-if="message.messages?.length > 1"
      class="mt-4 text-info cursor-pointer-text"
    >
      <div v-if="!message.isShow" @click="message.isShow = true">
        Показать больше
      </div>
      <div v-else @click="message.isShow = false">Свернуть</div>
    </div>
    <div v-if="message.isShow">
      <div v-for="item in message.messages" class="">
        <div
          :class="item.status === MessageStatus.SENT ? 'person-b' : 'person-a'"
        >
          <div
            class="message mt-2"
            :class="item.status === MessageStatus.SENT ? 'auth-bg' : 'auth-bg'"
          >
          <p
            v-html="item.text.replace(/%0A/g, '<br>').replace(/\n/g, '<br>')"
          ></p>
            <BaseFormatDate
              v-if="item.sentDate"
              class="text-sm text-secondary"
              :date="item.sentDate"
            />
            <div class="text-sm text-secondary" v-else>⏳ Сообщение ожидает отправки...</div>
          </div>
        </div>
      </div>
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

<style lang="scss" scoped>
.cursor-pointer-text:hover {
  transition: 0.4s;
  cursor: pointer;
}
.box {
  width: 80%;
  max-width: 400px;
}
.message {
  width: calc(100% - 100px);
  border-radius: 15px;
  padding: 1em;
}

.person-a {
  display: flex;
  align-items: flex-end;
}
.person-b .message {
  margin-left: 100px;
  text-align: left;
}
.message svg {
  height: 26px;
  vertical-align: middle;
}
.last {
  width: auto;
}
</style>
