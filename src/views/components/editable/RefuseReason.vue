<script lang="ts" setup>
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'

interface Props {
  type?: string
  field: string
  value: boolean
  id: number
  payload: object
  disabled?: boolean
  enabledColor?: string
  enabledText?: string
  disabledText?: string
  disabledColor?: string
}
const props = defineProps<Props>()
const emit = defineEmits<Emit>()
const valueResolve = () => {
  if (props.value)
    return {
      text: props.enabledText ? props.enabledText : 'Вкл',
      color: props.enabledColor ? props.enabledColor : 'success',
    }
  return {
    text: props.disabledText ? props.disabledText : 'Выкл',
    color: props.disabledColor ? props.disabledColor : 'disabled',
  }
}

const { sendPost } = senderRequest()

const refuseReasonsArr = [
  'Не устроила цена (дорого)',
  'Не устроил бот',
  'Игнор',
  'Другое',
]
const oldValue = ref(props.value)
const newValue = ref(oldValue.value)
const refuseReasonVal = ref('')
const isPreloader = ref(false)
const showDialog = ref(true)
const showTextArea = ref(false)
const reasonComment = ref('')
interface Emit {
  (e: 'update:value', value: boolean, data?: any): void
  (e: 'update'): void
  (e: 'close'): void
}
const change = async () => {
  if (!newValue.value) {
    showDialog.value = true
  } else {
    await sendData()
  }
}
const checkStringIsNotNull = (str: string): boolean => {
  return str?.length > 0 || false
}
const sendData = async () => {
  isPreloader.value = true
  const payload = <any>{ ...props.payload, field: props.field }
  payload[props.field] = props?.type ? newValue.value : !newValue.value
  const { requestStatus, data } = <RequestResult>(
    await sendPost('control/partner/change-isrefused', {
      id: props.id,
      value: true,
      refuseReason: checkStringIsNotNull(reasonComment.value)
        ? reasonComment.value
        : checkStringIsNotNull(refuseReasonVal.value)
        ? refuseReasonVal.value
        : null,
    })
  )
  if (requestStatus) {
    if (!props?.type) newValue.value = !newValue.value
    emit('update')
  } else {
    newValue.value = oldValue.value
  }
  oldValue.value = newValue.value
  emit('update:value', newValue.value, data?.data)
  isPreloader.value = false
}
const submitData = async () => {
  emit('close')
  showTextArea.value = false
  await sendData()
  refuseReasonVal.value = ''
  reasonComment.value = ''
}
const cancelSubmit = () => {
  emit('close')
  showTextArea.value = false
  refuseReasonVal.value = ''
  reasonComment.value = ''
}
const radioChangeListen = (event: CustomEvent) => {
  const val = event.target!.value as string
  showTextArea.value = val.includes('Другое')
  if (!showTextArea.value) {
    reasonComment.value = ''
  }
}
</script>

<template>
  <VDialog :model-value="showDialog" max-width="480">
    <VCard title="Причина отказа">
      <template v-slot:text>
        <VRadioGroup v-model="refuseReasonVal" @change="radioChangeListen">
          <VRadio
            v-for="(reason, reasonIndex) in refuseReasonsArr"
            :value="reason"
            :label="reason.toString()"
            :key="reasonIndex"
          ></VRadio>
        </VRadioGroup>
        <VTextarea
          style="padding-top: 1em"
          v-model="reasonComment"
          :disabled="!showTextArea"
          label="Комментарий"
        />
      </template>
      <VCardActions>
        <VBtn
          class="mt-4"
          variant="outlined"
          color="secondary"
          size="small"
          @click="cancelSubmit"
        >
          Отменить
        </VBtn>
        <VBtn
          class="mt-4"
          variant="outlined"
          color="info"
          size="small"
          :disabled="!(refuseReasonVal?.length > 0)"
          @click="submitData"
        >
          Обновить
        </VBtn>
      </VCardActions>
    </VCard>
  </VDialog>
</template>
<style lang="scss"></style>
