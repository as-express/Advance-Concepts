<script lang="ts" setup>
import { colors, icons } from './consts'

interface Emit {
  (e: 'update:icon', value: string): void
  (e: 'update:color', value: string): void
}
const params = defineProps<Props>()

const emit = defineEmits<Emit>()

interface Props {
  icon: string
  color: string
}

const picker = ref('#28c76f00')

watch(picker, () => {
  emit('update:color', picker.value)
})

const isDialogVisible = ref(false)
</script>

<template>
  <VDialog
    v-model="isDialogVisible"
    width="500"
  >
    <!-- Activator -->
    <template #activator="{ props }">
      <VAvatar
        class="cursor-pointer"
        :color="params.color"
        size="x-large"
        v-bind="props"
      >
        <VIcon
          size="28"
          :icon="params.icon"
        />
      </VAvatar>
    </template>

    <!-- Dialog close btn -->
    <DialogCloseBtn @click="isDialogVisible = !isDialogVisible" />

    <VCard :title="$t('Выберите иконку')">
      <VCardText>
        <VRow>
          <VCol
            cols="12"
            md="12"
          >
            <div class="d-flex flex-column align-center">
              <label class="mb-2">Предпросмотр</label>
              <VAvatar
                class="cursor-pointer"
                :color="params.color"
                size="x-large"
                v-bind="props"
              >
                <VIcon
                  size="28"
                  :icon="params.icon"
                />
              </VAvatar>
            </div>
          </VCol>
          <VCol
            cols="12"
            md="12"
          >
            <VSlideGroup class="d-flex align-center">
              <VSlideGroupItem
                v-for="(item, key) in colors"
                :key="key"
              >
                <VAvatar
                  class="ma-1 cursor-pointer"
                  :class="params.color === item ? 'border-dashed' : ''"
                  :color="item"
                  size="x-small"
                  @click="emit('update:color', item)"
                />
              </VSlideGroupItem>
            </VSlideGroup>
          </VCol>
          <VCol
            cols="12"
            md="12"
          >
            <div class="text-center">
              <VAvatar
                v-for="(item, key) in icons"
                :key="key"
                class="cursor-pointer ma-1"
                :variant="item !== params.icon ? 'tonal' : 'outlined'"
                color="secondary"
                @click="emit('update:icon', item)"
              >
                <VIcon
                  :icon="item"
                />
              </VAvatar>
            </div>
          </VCol>
        </VRow>
      </VCardText>

      <VCardText class="d-flex justify-end">
        <VBtn @click="isDialogVisible = false">
          Готово
        </VBtn>
      </VCardText>
    </VCard>
  </VDialog>
</template>
