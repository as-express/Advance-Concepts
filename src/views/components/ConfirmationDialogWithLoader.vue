<script setup lang="ts">
import SubmitBtn from '@/views/components/ui/buttons/SubmitBtn.vue'

interface Props {
  confirmationMsg: string
  additionalMsg?: string
  additionalColor?: string
  isDialogVisible: boolean
  btnText?: string
}

const isPreloader = ref(false)

interface Emit {
  (e: 'update:isDialogVisible', value: boolean): void
  (e: 'confirm', value: boolean): void
}

const props = defineProps<Props>()

const emit = defineEmits<Emit>()

const updateModelValue = (val: boolean) => {
  emit('update:isDialogVisible', val)
}

const triggerFinishConfirm = () => {
  isPreloader.value = false
  updateModelValue(false)
}

const onConfirmation = () => {
  isPreloader.value = true
  emit('confirm', true)
}

const onCancel = () => {
  emit('confirm', false)
  emit('update:isDialogVisible', false)
}

defineExpose({ triggerFinishConfirm })
</script>

<template>
  <VDialog
    max-width="500"
    :model-value="props.isDialogVisible"
    @update:model-value="updateModelValue"
  >
    <VCard class="text-center px-10 py-6">
      <VCardText>
        <VBtn
          icon
          variant="outlined"
          color="warning"
          class="mb-4"
          style="width: 88px; height: 88px; pointer-events: none"
        >
          <span class="text-5xl">!</span>
        </VBtn>

        <h6 class="text-lg font-weight-medium">
          {{ props.confirmationMsg }}
        </h6>
        <p
          v-if="props.additionalMsg"
          class="mb-0 mt-1"
          :class="`text-${
            props.additionalColor ? props.additionalColor : 'secondary'
          }`"
          v-html="props.additionalMsg"
        />
      </VCardText>

      <VCardActions class="align-center justify-center gap-2">
        <SubmitBtn
          :btn-text="btnText ? btnText : 'Перезапустить'"
          variant="elevated"
          @click="onConfirmation"
          :preloader="isPreloader"
        >
          {{ $t('pages.common.accept') }}
        </SubmitBtn>

        <VBtn color="secondary" variant="tonal" @click="onCancel">
          {{ $t('pages.common.cancel') }}
        </VBtn>
      </VCardActions>
    </VCard>
  </VDialog>
</template>
