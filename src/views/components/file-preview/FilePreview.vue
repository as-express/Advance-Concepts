<script lang="ts" setup>
interface Props {
  data: []
  type: string
  completedFields: boolean
  dottedPoints: []
}

const props = defineProps<Props>()

const emit = defineEmits<Emit>()

interface Emit {
  (e: 'update:completedFields', value: boolean): void
  (e: 'updateMappingFields', value: any): void
}

interface BtnField {
  name: string
  field: string
  value: number
  completed: boolean
  isPoint?: boolean
  marginParser?: boolean
}

const defaultBtn = [
  {
    name: 'Название товара',
    field: 'name',
    value: -1,
    completed: false,
    marginParser: true,
  },
  {
    name: 'Артикул',
    field: 'sku',
    value: -1,
    completed: false,
  },
  {
    name: 'Опт.цена',
    field: 'provPrice',
    value: -1,
    completed: false,
    marginParser: true,
  },
  {
    name: 'Цена',
    field: 'price',
    value: -1,
    completed: false,
  },
  {
    name: 'Мин.цена',
    field: 'minPrice',
    value: -1,
    completed: false,
  },
  {
    name: 'Макс.цена',
    field: 'minPrice',
    value: -1,
    completed: false,
  },
  {
    name: 'РРЦ цена',
    field: 'rrcPrice',
    value: -1,
    completed: false,
  },
  {
    name: 'Предзаказ',
    field: 'preOrder',
    value: -1,
    completed: false,
  },
  {
    name: 'Наличие',
    field: 'quantity',
    value: -1,
    completed: false,
  },
  {
    name: 'Опции',
    field: 'option',
    value: -1,
    completed: false,
  },
  {
    name: 'Примечание',
    field: 'note',
    value: -1,
    completed: false,
  },
]

const btnFields = ref<BtnField[]>([...defaultBtn, ...props.dottedPoints])

const getBtnFieldsByType = () => {
  const result: BtnField[] = []

  btnFields.value.forEach((btn: BtnField) => {
    if (props.type !== 'marginParser' || btn.marginParser === true)
      result.push(btn)
  })

  return result
}

const selectedBtnFieldIndex = ref(-1)

const selectBtnFieldIndex = (index: number) => {
  selectedBtnFieldIndex.value = index
}

const getBtnFieldColor = (index: number) => {
  if (selectedBtnFieldIndex.value === index)
    return 'info'

  if (btnFields.value[index].completed)
    return 'success'

  return 'secondary'
}

const getTdState = (indexTd: number) => {
  const indexField = btnFields.value.findIndex((item: any) => item.value === indexTd)
  if (indexField !== -1)
    return btnFields.value[indexField].name

  return null
}

const checkVisibleRefreshFields = () => {
  const visible = btnFields.value.findIndex((item: any) => item.value !== -1)

  return visible !== -1
}

const getClassTd = () => {
  let classes = ''
  if (selectedBtnFieldIndex.value !== -1)
    classes += 'td-active-select cursor-pointer'

  return classes
}

const selectedRequiredFields = () => {
  if (btnFields.value[0].completed && (btnFields.value[1].completed || btnFields.value[2].completed))
    emit('update:completedFields', true)

  else emit('update:completedFields', false)
}

const selectTd = (indexTd: number) => {
  if (selectedBtnFieldIndex.value === -1)
    return

  const unselectedIndex = btnFields.value.findIndex((item: any) => item.value === indexTd)
  if (unselectedIndex !== -1) {
    btnFields.value[unselectedIndex].completed = false
    btnFields.value[unselectedIndex].value = -1
  }

  btnFields.value[selectedBtnFieldIndex.value].completed = true
  btnFields.value[selectedBtnFieldIndex.value].value = indexTd

  selectedBtnFieldIndex.value = -1

  selectedRequiredFields()

  emit('updateMappingFields', btnFields.value)
}

const refreshFields = () => {
  btnFields.value = btnFields.value.map((item: any) => {
    return { ...item, value: -1, completed: false }
  })
  emit('update:completedFields', false)
}
</script>

<template>
  <div>
    <div class="text-h6 mb-4">
      Сопоставьте столбцы со значениями в прайсе
    </div>
    <div class="text-sm mt-3 mb-4">
      <div class="mt-1">
        <div class="d-flex flex-column mt-2">
          <span>1. Кликните на кнопку ниже</span>
          <span>2. Далее кликните на нужный столбец в прайсе</span>
          <span>3. Сопоставленная кнопка загорится зелённым цветом</span>
          <span
            v-if="!props.completedFields"
            class="text-warning pt-1"
          >Обязательные поля: название товара, опт.цена или цена</span>
          <span class="text-error">Внимание! Артикул выбирайте только в том случае, если в прайсе указан Ваш, а не поставщика.<br>Иначе у товара изменится артикул, на артикул поставщика.</span>
        </div>
      </div>
      <div class="d-flex flex-wrap gap-2 mt-4">
        <VBtn
          v-for="(item, indexField) in getBtnFieldsByType()"
          :key="indexField"
          size="x-small"
          variant="tonal"
          :color="getBtnFieldColor(indexField)"
          @click="selectBtnFieldIndex(indexField)"
        >
          {{ item.name }}
        </VBtn>
      </div>
      <div
        v-if="checkVisibleRefreshFields()"
        class="text-link mt-4 d-flex align-center"
        @click="refreshFields"
      >
        <VIcon
          icon="tabler-x"
          class="text-error mr-1"
        />
        Сбросить сопоставления
      </div>
    </div>
    <VTable
      class="border-e border-s"
      :class="selectedBtnFieldIndex === -1 ? 'opacity-5' : ''"
    >
      <tbody>
        <tr
          v-for="(item, indexTr) in props.data"
          :key="indexTr"
        >
          <td
            v-for="(field, indexTd) in item"
            :key="indexTd"
            :class="getClassTd()"
            @click="selectTd(indexTd)"
          >
            <div class="pt-1">
              {{ field }}
            </div>
            <div
              v-if="getTdState(indexTd)"
              class="d-flex align-center text-caption text-opacity-5"
            >
              <VIcon
                icon="tabler-check"
                class="text-success mr-1"
              />
              {{ getTdState(indexTd) }}
            </div>
          </td>
        </tr>
      </tbody>
    </VTable>
  </div>
</template>
