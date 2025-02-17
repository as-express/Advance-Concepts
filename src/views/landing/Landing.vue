<script setup lang="ts">
import BlockMain from '@/views/landing/blocks/BlockMain.vue'
import LandingHeader from '@/views/landing/components/LandingHeader.vue'
import BlockTeam from '@/views/landing/blocks/BlockTeam.vue'
import BlockWork from '@/views/landing/blocks/BlockWork.vue'
import BlockFaq from '@/views/landing/blocks/BlockFaq.vue'
import BlockWhyWe from '@/views/landing/blocks/BlockWhyWe.vue'
import LandingFooter from '@/views/landing/components/LandingFooter.vue'
import BlockBeginners from '@/views/landing/blocks/BlockBeginners.vue'
import BlockTariffs from '@/views/landing/blocks/BlockTariffs.vue'
import BlockReview from '@/views/landing/blocks/BlockReview.vue'

onMounted(() => {
  // Добавление скрипта Google Tag Manager в head
  const gtmScript = document.createElement('script')
  gtmScript.innerHTML = `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-M7CSSZ6Q');`
  document.head.appendChild(gtmScript)

  // Добавление noscript для Google Tag Manager в body
  const gtmNoScript = document.createElement('noscript')
  gtmNoScript.innerHTML = `<iframe src="https://www.googletagmanager.com/ns.html?id=GTM-M7CSSZ6Q"
height="0" width="0" style="display:none;visibility:hidden"></iframe>`
  document.body.appendChild(gtmNoScript)
})
</script>

<template>
  <div
    class="layout-wrapper layout-nav-type-horizontal layout-content-width-boxed"
  >
    <LandingHeader />

    <BlockMain />
    <div class="layout-page-content">
      <BlockWhyWe />
      <VDivider class="mt-16" />
      <BlockWork />
      <VDivider class="mt-16" />
      <!-- <BlockReview /> -->
      <VDivider class="mt-16" />
      <BlockTariffs />
      <VDivider class="mt-16" />
      <BlockBeginners />
      <VDivider class="mt-16" />
      <!-- <BlockTeam /> -->
      <VDivider class="mt-16" />
      <BlockFaq />
    </div>
    <LandingFooter />
  </div>
</template>

<route lang="yaml">
meta:
  layout: blank
</route>
