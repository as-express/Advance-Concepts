<script lang="ts" setup>
import { getLocalStorageArrayJSON } from '@/shared/auth/service';
import AddExistingProductFromKaspi from '@/views/components/trade/product/form/AddExistingProductFromKaspi.vue'
import SyncFromShopForm from '@/views/components/trade/product/form/SyncFromShopForm.vue'

const activeTab = ref('addKaspiProductFromSearch')
const user = ref(getLocalStorageArrayJSON('userData'))

</script>

<template>
    <VRow>
        <VCol cols="12" md="10" offset="md-1">
            <VCard>
                <VTabs v-model="activeTab" direction="vertical">
                    <VTab value="addKaspiProductFromSearch" class="text-high-emphasis">
                        {{ $t("pages.product.form.add-product-from-search") }}
                    </VTab>
                    <VTab v-if="user.partnerId == 1"  value="SyncFromShopForm" class="text-high-emphasis">
                        {{ $t("pages.product.form.sync-from-shop") }}
                    </VTab>
                </VTabs>
                <VDivider />

                <div v-if="activeTab == 'addKaspiProductFromSearch'">
                    <AddExistingProductFromKaspi />
                </div>
                <div v-else>
                    <SyncFromShopForm />
                </div>
            </VCard>
        </VCol>
    </VRow>
</template>

<route lang="yaml">
meta:
    action: KaspiShopProductForm
    subject: KaspiShop
</route>
  