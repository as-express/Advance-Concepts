<script lang="ts" setup>
import formatUtils from '@/shared/format.utils'
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'

interface Props {
  title?: string
  field: string
  value?: string | number | undefined
  format?: string
  prepend?: string
  append?: string
  minWidth?: string
  api?: string
  payload: object
  disabled?: boolean
  availableZero?: boolean
  notVisibleAppendNull?: boolean
  canSendZero?: boolean
}

const props = defineProps<Props>()
const emit = defineEmits<Emit>()

interface Emit {
  (e: 'update:value', value: string | number | undefined, data?: any): void
  (e: 'update:sended', value: string | number | undefined, data?: any): void
}

const { sendPost } = senderRequest()

const { formatNumber } = formatUtils()

const isPreloader = ref(false)
const inputEditable = ref()
const activeEditable = ref(false)

const activator = () => {
  if (props.disabled)
    return

  activeEditable.value = true
  setTimeout(() => {
    inputEditable.value.select()
  }, 10)
}

const oldValue = ref(props.value)
const newValue = ref(oldValue.value)

const deactivator = () => {
  activeEditable.value = false
  newValue.value = oldValue.value
  emit('update:value', oldValue.value)
}

const isNull = () => {
  const value = props.value

  return (!value || value.toString().trim() === '') && (value !== 0 || (value === 0 && !props.availableZero))
}

const getValueResolve = () => {
  let value = props.value
  if (isNull())
    return '???'
  if (props.format === 'number')
    value = `${formatNumber(value)}`

  return value
}

const sendValue = async () => {
  const isChanged = oldValue.value === newValue.value;
  const checkIsCanSendZeroAndValue = props.canSendZero && newValue.value === 0;
  
  if ( isChanged && !checkIsCanSendZeroAndValue) {
    activeEditable.value = false

    return emit('update:value', oldValue.value)
  }

  const value = props.format === 'number' ? parseInt(`${newValue.value}`) : newValue.value
  const payload = <any>{ ...props.payload, field: props.field, value }
    
    payload[props.field] = value
    
  if(props.api) {
    isPreloader.value = true
    const { requestStatus, data } = <RequestResult> await sendPost(props.api, payload)
    if (requestStatus) {
      emit('update:value', value, data)
      emit('update:sended', value, data)
      activeEditable.value = false
      oldValue.value = newValue.value
    }
    else {
      emit('update:value', oldValue.value)
      activeEditable.value = false
    }
    isPreloader.value = false
  } else {
    emit('update:value', value)
    activeEditable.value = false
    oldValue.value = newValue.value
  }  
}
</script>

<template>
  <div class="position-relative">
    <div
      v-if="!activeEditable"
      :class="!props.disabled ? `text-link` : 'text-disabled'"
      :title="props.title"
      @click="activator"
    >
      <span>{{ props.prepend }}</span>
      <span>{{ getValueResolve() }}</span>
      <span v-if="!props.notVisibleAppendNull || !isNull()">{{ props.append }}</span>
    </div>
    <div
      v-if="activeEditable"
    >
      <VTextField
        ref="inputEditable"
        v-model="newValue"
        density="compact"
        :type="props.format ? props.format : 'number'"
        :style="`min-width:${props.minWidth ? props.minWidth : '100'}px; max-width:300px;`"
        class="input-editable"
        :disabled="isPreloader"
        @input="emit('update:value', newValue)"
        @keyup.enter="sendValue"
        @keyup.esc="deactivator"
      />
      <div
        v-if="!isPreloader"
        class="d-flex gap-1 mt-1"
      >
        <VBtn
          size="small"
          variant="text"
          color="success"
          icon="tabler-check"
          @click="sendValue"
        />
        <VBtn
          size="small"
          variant="text"
          color="error"
          icon="tabler-x"
          @click="deactivator"
        />
      </div>
      <div
        v-else
        class="mt-1"
      >
        <VProgressLinear
          indeterminate
          color="primary"
          size="x-small"
          width="1"
        />
      </div>
    </div>
  </div>
</template>
