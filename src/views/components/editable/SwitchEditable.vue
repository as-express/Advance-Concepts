<script lang="ts" setup>
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'
import ConfirmationDialog from '@/views/components/ConfirmationDialog.vue'

interface Props {
  type?: string
  field: string
  value: boolean
  api?: string
  isNumeric?: boolean
  payload: object
  disabled?: boolean
  enabledColor?: string
  enabledText?: string
  disabledText?: string
  disabledColor?: string
  additionalMessage?: string
  additionalMessageCancel?: string
  confirmationMessage?: string
  confirmationMessageCancel?: string
}

const props = defineProps<Props>()

const emit = defineEmits<Emit>()

const { sendPost } = senderRequest()

const valueResolve = () => {
  if (props.value) {
    return {
      text: props.enabledText ? props.enabledText : 'Вкл',
      color: props.enabledColor ? props.enabledColor : 'success',
    }
  }

  return {
    text: props.disabledText ? props.disabledText : 'Выкл',
    color: props.disabledColor ? props.disabledColor : 'disabled',
  }
}

const oldValue = ref(props.value)
const newValue = ref(oldValue.value)

interface Emit {
  (e: 'update:value', value: boolean, data?: any): void
  (e: 'update'): void
  (e: 'update:state'): void
}

const isPreloader = ref(false)

const toNumeric = (value: boolean) => (value ? 1 : -1)

const dialog = ref(false)

const handleSwitchChange = () => {
  dialog.value = true
}

const confirmChange = async () => {
  dialog.value = false
  await change()
}

const cancelChange = () => {
  newValue.value = !newValue.value
  dialog.value = false
}

const change = async () => {
  const payload = <any>{ ...props.payload, field: props.field }

  const tempValue = props?.type ? newValue.value : !newValue.value

  payload[props.field] = props.isNumeric ? toNumeric(tempValue) : tempValue

  if (props.api) {
    isPreloader.value = true

    const { requestStatus, data } = <RequestResult>(
      await sendPost(props.api, payload)
    )
    if (requestStatus) {
      if (!props?.type) newValue.value = !newValue.value
      if (payload?.isUseXml === false) emit('update:state')

      emit('update')
    } else newValue.value = oldValue.value
    oldValue.value = newValue.value
    emit('update:value', newValue.value, data?.data)
    isPreloader.value = false
    return
  }
  if (!props?.type) newValue.value = !newValue.value
  oldValue.value = newValue.value
  emit('update:value', newValue.value)
}
</script>

<template>
  <div v-if="!isPreloader">
    <VSwitch
      v-if="props.type === 'switch-confirm'"
      v-model="newValue"
      density="compact"
      class="ma-n1"
      color="success"
      :disabled="props.disabled"
      @change="handleSwitchChange"
    />
    <VSwitch
      v-else-if="props.type === 'switch'"
      v-model="newValue"
      density="compact"
      class="ma-n1"
      color="success"
      :disabled="props.disabled"
      @change="change"
    />
    <div v-else>
      <a
        v-if="!props.disabled"
        :class="`text-${valueResolve().color} font-weight-semibold`"
        @click="change"
        >{{ valueResolve().text }}</a
      >
      <span v-else :class="`text-${valueResolve().color}`">{{
        valueResolve().text
      }}</span>
    </div>
  </div>
  <VProgressCircular
    v-else
    indeterminate
    color="primary"
    size="x-small"
    width="1"
  />

  <ConfirmationDialog
    v-model:isDialogVisible="dialog"
    :confirmation-msg="
      newValue ? props.confirmationMessage : props.confirmationMessageCancel
    "
    :additional-msg="
      newValue ? props.additionalMessage : props.additionalMessageCancel
    "
    :persistent-prop="true"
    @confirm="confirmChange"
    @cancel="cancelChange"
  />
</template>
