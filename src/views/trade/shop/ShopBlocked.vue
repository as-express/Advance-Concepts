<template>
  <div class="position-absolute w-100 h-100 d-flex flex-column align-center justify-center gap-6" style="z-index:1">
    <div class="text-center">
      <h3 class="text-uppercase text-error">
        {{ $t('pages.shop.kaspi-blocked-shop-title') }}
      </h3>
      <div>
        <div class="mt-2">
          {{ $t('pages.shop.kaspi-blocked-shop-body') }}<br>
          {{ $t('pages.shop.kaspi-blocked-shop-body-1') }}<br>
          {{ $t('pages.shop.kaspi-blocked-shop-body-2') }}
        </div>
      </div>
    </div>
  </div>
</template>
