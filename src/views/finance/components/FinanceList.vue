<script lang="ts" setup>
import type { FinanceItemDto } from '@/views/finance/consts'
import FinanceItem from '@/views/finance/components/FinanceItem.vue'

const props = defineProps<Props>()

const emit = defineEmits<Emit>()

interface Props {
  items: FinanceItemDto[]
  drag: boolean
  group: string
}

interface Emit {
  (e: 'initTransaction', payload: { fromId: number; toId: number }): void
}

const startDrag = (e: any, selectedGroup: string, item: FinanceItemDto) => {
  e.target.style.background = 'transparent'
  e.dataTransfer.dropEffect = 'move'
  e.dataTransfer.effectAllowed = 'move'
  e.dataTransfer.setData('fromItem', JSON.stringify(item))
  e.dataTransfer.setData('selectedGroup', selectedGroup)
}

const fromId = ref()
const toId = ref()

const onDrop = (e: any, group: string, to: FinanceItemDto) => {
  const selectedGroup = e.dataTransfer.getData('selectedGroup')
  if (selectedGroup === 'coming' && group === 'coming')
    return

  const from: FinanceItemDto = JSON.parse(e.dataTransfer.getData('fromItem'))

  if (to.id === from.id)
    return

  if (group === 'coming')
    return

  if (selectedGroup === 'coming' && group === 'expense')
    return

  fromId.value = from.id
  toId.value = to.id

  emit('initTransaction', { fromId: from.id, toId: to.id })
}

const currentRouter = useRouter()

const goForm = (id: number) => {
  currentRouter.push({ name: 'finance-form-id', params: { id } })
}
</script>

<template>
  <div>
    <VCard>
      <VCardText class="d-flex flex-wrap gap-4">
        <FinanceItem
          v-for="(item, key) in props.items"
          :key="key"
          :item="item"
          :draggable="props.drag"
          view-balance
          @click="goForm(item.id)"
          @drop="onDrop($event, props.group, item)"
          @dragover.prevent
          @dragenter.prevent
          @dragstart="startDrag($event, props.group, item)"
        />
        <VResponsive
          max-width="100"
          min-width="100"
          class="overflow-hidden"
        >
          <div class="d-flex flex-column align-center">
            <div class="text-sm text-no-wrap">
              Добавить
            </div>
            <RouterLink
              :to="{ name: `finance-form-id`, params: { id: `new-${props.group}` } }"
            >
              <VAvatar
                color="secondary"
                variant="tonal"
                size="42"
                class="mt-2 mb-2 cursor-pointer"
              >
                <VIcon
                  size="24"
                  icon="tabler-plus"
                />
              </VAvatar>
            </RouterLink>
          </div>
        </VResponsive>
      </VCardText>
    </VCard>
  </div>
</template>
