<script lang="ts" setup>
import senderRequest from '@/shared/request'

interface Props {
  partnerShops: Array<{ id: number; name: string }>
}
const props = defineProps<Props>()
const emit = defineEmits<Emit>()

const { sendPost } = senderRequest()

const isPreloader = ref(false)
const showDialog = ref(true)
const margin = ref(0)
const minMargin = ref(0)
const partnerShops = ref(props.partnerShops)
const selectedShop = ref(null)

interface Emit {
  (e: 'update'): void
  (e: 'close'): void
}

const sendData = async () => {
  isPreloader.value = true
  emit('close')
}

const submitData = async () => {
  await sendData()
}

const cancelSubmit = () => {
  console.log('cancel')
  emit('close')
}

watch(selectedShop, newShopId => {
  const selected = props.partnerShops.find(shop => shop.id === newShopId)
  if (selected) {
    margin.value = selected.margin
    minMargin.value = selected.minMargin
  }
  else {
    margin.value = 0
    minMargin.value = 0
  }
})
</script>

<template>
  <VDialog v-model="showDialog" max-width="480">
    <VCard title="Обновить маржу магазинов">
      <VForm ref="form" class="m-10">
        <VRadioGroup v-model="selectedShop" class="mb-4">
          <VRadio
            v-for="shop in partnerShops"
            :key="shop.id"
            :value="shop.id"
          >
            <template #label>
              <span class="mr-1">{{ shop.name }}</span>
              <span class="text-info">{{ shop.margin }}% / {{ shop.minMargin }}%</span>
            </template>
          </VRadio>
        </VRadioGroup>

        <VTextField
          v-model="margin"
          label="Маржа (%)"
          type="number"
          class="mb-5"
          required
        />
        <VTextField
          v-model="minMargin"
          label="Минимальная маржа (%)"
          type="number"
          required
        />
      </VForm>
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
          :disabled="margin > 0"
          @click="submitData"
        >
          Обновить
        </VBtn>
      </VCardActions>
    </VCard>
  </VDialog>
</template>

<style lang="scss"></style>
