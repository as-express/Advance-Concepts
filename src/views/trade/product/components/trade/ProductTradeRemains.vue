<script lang="ts" setup>
interface Props {
  value: number
}

const params = defineProps<Props>()

const menuOpen = ref(false)

const newQuantity = ref(params.value !== -1 ? params.value : '')
</script>

<template>
  <VMenu
    v-model="menuOpen"
    location="top"
    :close-on-content-click="false"
  >
    <template #activator="{ props }">
      <a
        class="text-link"
        v-bind="props"
      >
        {{ params.value !== -1 ? `${params.value} шт` : '???' }}
      </a>
    </template>

    <VCard
      max-width="300"
    >
      <VList>
        <VListItem>
          <div class="d-flex justify-space-between align-center">
            <div class="font-weight-semibold">
              Остатки
            </div>
            <VIcon
              class="cursor-pointer"
              color="secondary"
              icon="tabler-x"
              @click="menuOpen = false"
            />
          </div>
        </VListItem>
      </VList>

      <VDivider />

      <VCardText>
        <VRow>
          <VCol cols="12">
            <VTextField
              v-model="newQuantity"
              suffix="шт"
              class="mw-200"
              label="Количество"
              persistent-hint
            />
          </VCol>
          <VCol cols="12">
            <VTextField
              v-model="newQuantity"
              suffix="шт"
              class="mw-200"
              label="Количество - 1C"
              hint="Источник - 1C"
              persistent-hint
            />
          </VCol>
          <VCol cols="12">
            <div class="text-right">
              <VBtn
                variant="outlined"
                size="small"
              >
                Сохранить
              </VBtn>
            </div>
          </VCol>
        </VRow>
      </VCardText>
    </VCard>
  </VMenu>
</template>
