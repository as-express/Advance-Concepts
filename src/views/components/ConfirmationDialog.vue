<script setup lang="ts">
interface Props {
  confirmationMsg: string | undefined
  additionalMsg?: string
  additionalColor?: string
  isDialogVisible: boolean
  persistentProp?: boolean
}

interface Emit {
  (e: 'update:isDialogVisible', value: boolean): void
  (e: 'confirm', value: boolean): void
  (e: 'cancel', value: boolean): void
}

const props = defineProps<Props>()

const emit = defineEmits<Emit>()

const updateModelValue = (val: boolean) => {
  emit('update:isDialogVisible', val)
}

const onConfirmation = () => {
  emit('confirm', true)

  updateModelValue(false)
}

const onCancel = () => {
  emit('cancel', false)
  emit('update:isDialogVisible', false)
}
</script>

<template>
  <VDialog
    max-width="500"
    :model-value="props.isDialogVisible"
    @update:model-value="updateModelValue"
    :persistent="persistentProp"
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
        <VBtn variant="elevated" @click="onConfirmation">
          {{ $t('pages.common.accept') }}
        </VBtn>

        <VBtn color="secondary" variant="tonal" @click="onCancel">
          {{ $t('pages.common.cancel') }}
        </VBtn>
      </VCardActions>
    </VCard>
  </VDialog>
</template>
