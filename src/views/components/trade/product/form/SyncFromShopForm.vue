<script lang="ts" setup>
import senderRequest from '@/shared/request'
import type { RequestResult } from '@/shared/request'
import { useTradeProductStore } from '@/shared//TradeProduct/TradeProductStore'

import { VForm } from 'vuetify/components'
import SubmitBtn from '@/views/components/ui/buttons/SubmitBtn.vue'
import ProductCardForForm from '@/views/components/trade/product/form/ProductCardForForm.vue'
import ShopSwitchForProducts from '@/views/trade/product/components/ShopSwitchForProducts.vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const { sendPost } = senderRequest()
const currentRouter = useRouter()
const store = useTradeProductStore()

const IS_ONSALE_TYPE = [
    { label: t('pages.product.bot.on-sale'), value: true },
    { label: t('pages.product.bot.archived'), value: false },
]

const selectedShopId = ref(0)
const notFoundMessage = ref(false)
const isUseXml = ref(false)
const refVForm = ref<VForm>()
const isPreloader = ref(false)
const savePreloader = ref(false)
const formData = ref({ isOnSale: true, sku: '' })

store.setProducts([])


const selectShop = (data: { id: number; selected: boolean, isUseXml: boolean }) => {
    selectedShopId.value = data.id
    isUseXml.value = data.isUseXml
}

const form = async () => {
    console.log('FORM SEARCH')
    notFoundMessage.value = false
    const { requestStatus, data} = <RequestResult>await sendPost('shop/product/one-product-sync-by-partner', {
        shopId: selectedShopId.value,
        ...formData.value,
    })

    if (requestStatus) {
        if(data.data.length > 0) addOffer(data.data[0])
        else notFoundMessage.value = true
    }
}

const addOffer = (product: any) => {
    isPreloader.value = false;
    store.setProducts([...store.products, { ...product }])
}

const onSubmit = () => {
    isPreloader.value = true;
    refVForm.value?.validate().then(({ valid: isValid }) => {
        if (isValid) form()
    })
}

const onDeleteOffer = (index: number) => {
    console.log(index)
    store.deleteProductByIndex(index)
}

const saveProducts = async() => {
    console.log('SAVE PRODUCTS')
    const products = JSON.parse(JSON.stringify(store.products));
    const { requestStatus, data} = <RequestResult> await sendPost('shop/product/one-product-sync-by-partner', {
        products,
        shopId: selectedShopId.value,        
    })
    if(requestStatus) currentRouter.push('/trade/product/')
}


</script>

<template>
    <VCard>
        <VDivider />
        <ShopSwitchForProducts @selected-shop="selectShop" :shop-id="selectedShopId" />

        <VCardText style="max-height: 350px;">
            <VForm ref="refVForm" @submit.prevent="onSubmit">
                <VRow>
                    <VCol cols="12" md="12">
                        <VRadioGroup v-model="formData.isOnSale" inline>
                            <VRadio v-for="radio in IS_ONSALE_TYPE" :key="radio.label" :label="radio.label"
                                :value="radio.value" />
                        </VRadioGroup>
                    </VCol>
                    <VCol cols="12" md="12">
                        <VRow class="gap-3">
                            <VTextField v-model="formData.sku" :label="$t('pages.product.form.search-label-article')" />
                            <SubmitBtn icon="tabler-search" :preloader="isPreloader" :icon-size="22" :no-text="true" />
                        </VRow>
                    </VCol>
                </VRow>
            </VForm>
        </VCardText>
        <VDivider />

        <div v-for="(product, indexProduct) in store.products">
            <ProductCardForForm :is-use-xml="isUseXml" :product="product" :index-product="indexProduct"
                @onDeleteOffer="onDeleteOffer" />
        </div>
        <div class="text-red-400 w-full text-center my-3" v-if="notFoundMessage"> Не найдено </div>
        <div class="flex justify-center my-8">
            <VBtn :disabled="savePreloader" @click="saveProducts">Сохранить</VBtn>
        </div>
    </VCard>
</template>
