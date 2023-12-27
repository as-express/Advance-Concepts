<script lang="ts" setup>
import { VForm } from 'vuetify/components'
import type { RequestResult } from '@/plugins/request'
import senderRequest from '@/plugins/request'
import { requiredValidator } from '@validators'

const rating = ref(0)
const comment = ref(null)

const {
  sendPost,
} = senderRequest()

const refVForm = ref<VForm>()

const addReview = async () => {
  const res = <RequestResult> await sendPost('media/review/create', {
    rating: rating.value,
    comment: comment.value,
  })

  if (res.requestStatus) {
    refVForm.value?.reset()
    refVForm.value?.resetValidation()
    rating.value = 0
  }
}

const onSubmit = () => {
  refVForm.value?.validate()
    .then(({ valid: isValid }) => {
      if (isValid)
        return addReview()
    })
}
</script>

<template>
  <VCard>
    <VCardItem class="text-center pb-0">
      <VCardTitle>Оцените DEMETRA, нам очень важно Ваше мнение.</VCardTitle>
    </VCardItem>
    <VCardText>
      <VForm
        ref="refVForm"
        @submit.prevent="onSubmit"
      >
        <div class="text-center">
          <div class="d-flex flex-column align-center mb-2">
            <VRating
              v-model="rating"
              size="x-large"
            />
          </div>
          <div
            v-if="rating !== 0"
            class="mb-4"
          >
            <div v-if="rating > 3">
              Рады с Вами сотрудничать 😍
            </div>
            <div v-else-if="rating <= 3">
              Обязательно напишите что Вам не понравилось 😳
            </div>
          </div>
        </div>
        <VTextarea
          v-model="comment"
          placeholder="Напишите комментарий, отзыв, предложение..."
          rows="3"
          :rules="[requiredValidator]"
        />
        <div class="text-right">
          <VBtn
            class="mt-4"
            :disabled="rating === 0"
            type="submit"
          >
            Отправить
          </VBtn>
        </div>
      </VForm>
    </VCardText>
  </VCard>
</template>

