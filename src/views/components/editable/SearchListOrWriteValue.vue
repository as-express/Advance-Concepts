<script lang="ts" setup>
import debounce from 'lodash.debounce'
import type { RequestResult } from '@/plugins/request'
import senderRequest from '@/plugins/request'
import { selectedIdValidator } from '@validators'

const props = defineProps<Props>()

const emit = defineEmits<Emit>()

const {
  sendPost,
  sendGet,
} = senderRequest()

interface Emit {
  (e: 'update:value', value: string | number | null): void
}

interface Props {
  accessAdd?: boolean
  api: string
  apiCreate?: string
  label: string
  fieldValue: string
  initSearch?: boolean
  value: string | number
  searchToSelect?: boolean
  hint?: string
}
const isPreloader = ref(false)
const isPreloaderCreate = ref(false)
const isSearch = ref(false)

const isExistsItem = ref(false)
const resultList = ref([])

const query = ref('')
const selectedId = <any>ref(props.value)

const findIndexItemExists = () => {
  const index = resultList.value.findIndex(item => item[props.label] === query.value)

  isExistsItem.value = index !== -1

  return index
}

const updateSelected = () => {
  const index = findIndexItemExists()

  console.log('US', index, props.fieldValue, props.label, resultList.value)
  if (index !== -1) {
    selectedId.value = resultList.value[index][props.fieldValue]
    query.value = resultList.value[index][props.label]
  }
  else { selectedId.value = null }
}

const search = async () => {
  isPreloader.value = true

  const { requestStatus, data } = <RequestResult> await sendGet(props.api, {
    query: query.value,
  })

  if (requestStatus) {
    const { list } = data

    resultList.value = list

    if (selectedId.value) {
      const findIndex = resultList.value.findIndex(item => item[props.fieldValue] === selectedId.value)

      console.log('FIND INDEX', findIndex, selectedId.value)
      if (findIndex !== -1)
        query.value = resultList.value[findIndex][props.label]
    }
  }
  isPreloader.value = false
  isSearch.value = true
  updateSelected()
}

if (props.initSearch)
  search()

const onSearch = debounce(() => {
  search()
}, 500)

const updateValue = (value: string) => {
  query.value = value
  updateSelected()
  emit('update:value', selectedId.value)
  if (props.searchToSelect)
    search()
}

const create = async () => {
  isPreloaderCreate.value = true
  if (!props.apiCreate)
    return

  const payload = <any>{}

  payload[props.label] = query.value

  const { requestStatus, data } = <RequestResult> await sendPost(props.apiCreate, payload)

  if (requestStatus) {
    query.value = ''

    return search()
  }
  isPreloaderCreate.value = false
}
</script>

<template>
  <div>
    <div class="d-flex gap-3">
      <VTextField
        v-model="query"
        :rules="[selectedIdValidator(selectedId)]"
        :hint="props.hint"
        persistent-hint
        @input="onSearch"
      />
      <VBtn
        v-if="!isExistsItem && props.apiCreate"
        variant="outlined"
        color="success"
        @click="create"
      >
        Создать
      </VBtn>
    </div>

    <VProgressLinear
      v-if="isPreloader"
      class="mt-2"
      size="x-small"
      indeterminate
      color="primary"
    />
    <div class="ml-4 mt-4 mb-3">
      <div
        v-if="resultList.length > 0 && !isPreloader"
        class="d-flex gap-3 flex-wrap"
      >
        <div
          v-for="(item, key) in resultList"
          :key="key"
          class="text-link"
          @click="updateValue(item[props.label])"
        >
          {{ item[props.label] }}
        </div>
      </div>
      <div
        v-else-if="resultList.length === 0 && isSearch"
        class="text-sm text-secondary"
      >
        Результаты не найдены
      </div>
    </div>
  </div>
</template>
