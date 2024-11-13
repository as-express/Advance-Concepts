<script setup lang="ts">
import InputEditable from '@/views/components/editable/InputEditable.vue'

interface Props {
  shopId: number
  shopProductId: string | number
  productId: string
  text?: string
}

const props = defineProps<Props>()

const text = ref(props.text)
</script>

<template>
  <div class="d-flex">
    <span class="pr-2">{{ $t('pages.product.note') }}:</span>
    <InputEditable
      v-model:value="text"
      style="min-width: 300px"
      api="shop/product/form-comment"
      format="text"
      field="text"
      :payload="{
        shopId: props.shopId,
        shopProductId: props.shopProductId,
        productId: props.productId,
      }"
    />
  </div>
</template>
