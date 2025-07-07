<script lang="ts" setup>
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'
import DialogCloseBtn from '@core/components/DialogCloseBtn.vue'

interface Props {
  shopId: number
  merchantId: number
  brands : any[] 
}
interface Emit {
  (e: 'close'): void
  (e: 'update:list'): void;
}
const isPreloader = ref(false)

const props = defineProps<Props>()
const emit = defineEmits<Emit>()

const { sendGet, sendPost } = senderRequest()

const brandList = ref([])
const brandIds = ref([])
const isDialogVisible = ref(true)


const fetchBrands = async () => {
  const { requestStatus, data } = <RequestResult>(
    await sendGet('/shop/product/brands-export', { shopId: props.shopId })
  )
  if (requestStatus){
    const existingBrandNames = new Set(props.brands.map(brand => brand.brandName.toLowerCase()));

    brandList.value = data.filter((brand: {id: number, brandName: string}) =>
      !existingBrandNames.has(brand.brandName.toLowerCase())
    );
  }
}
const close = () => {
  emit('close');
  emit('update:list');
}

const addBrand = async () => {
  isPreloader.value = true;
  const body = {
    shopId: props.shopId,
    merchantId: props.merchantId,
    brandIds: brandIds.value,
  }
  const { requestStatus } = <RequestResult>(
    await sendPost('/shop/add-ignore-brands-shop', body)
  )
  console.log(requestStatus)
  if (requestStatus){
    isPreloader.value = false
    isDialogVisible.value = false
    emit('update:list')
    emit('close')
  }
  console.log(isPreloader.value)
}


fetchBrands()
</script>

<template>
  <VOverlay v-model="isDialogVisible" class="align-center justify-center" min-width="600">
    <VCard min-height="200" class="align-center">
      <div class="d-flex justify-end">
        <DialogCloseBtn @click="close" class="no-background-btn" />
      </div>

      <VSelect
        class="mx-8 mt-4"
        chips
        multiple
        clearable
        v-model="brandIds"
        item-title="brandName"
        item-value="id"
        label="Бренды"
        :items="brandList"
      />

      <div class="d-flex justify-center mt-4 mb-4"> <VBtn
            v-if="!isPreloader"
            color="warning"
            variant="tonal"
            @click="addBrand"
          >
          Добавить бренды
          </VBtn>
      </div>
    </VCard>
  </VOverlay>
</template>
<style scoped>
/* Target the component and remove its background */
.no-background-btn {
  background-color: transparent !important; /* Use !important to override Vuetify's default styles */
  box-shadow: none !important; /* Remove any shadow if present */
}

/* If the button has a specific element inside it (e.g., a VBtn), you might need to target that */
.no-background-btn .v-btn {
  background-color: transparent !important;
  box-shadow: none !important;
}
</style>