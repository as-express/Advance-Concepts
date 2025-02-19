<template>
  <div class="border-t" style="z-index: 1001; background-color: rgb(var(--v-theme-surface), 1)">
    <div class="layout-navbar" style="block-size: 76px">
      <div class="navbar-content-container">
        <div class="w-100 d-flex align-center justify-space-between">
          <!-- 👉 Footer: left content -->

          <span class="d-flex flex align-center text-standart-theme gap-10">
            <span>
              Сделано с любовью
              <VIcon icon="tabler-heart-filled" color="error" size="1.25rem" class="mx-1" />
              {{ new Date().getFullYear() }}
            </span>
          </span>
          <!-- 👉 Footer: right content -->
          <span class="d-md-flex gap-x-4 text-primary d-none">
            <RouterLink :to="{ name: 'policy' }" target="_blank">Пользовательское соглашение</RouterLink>
            <RouterLink :to="{ name: 'payment-policy' }" target="_blank">Политика оплаты</RouterLink>
            <RouterLink :to="{ name: 'privacy-policy' }" target="_blank">Политика конфиденциальности</RouterLink>
          </span>
        </div>
      </div>
    </div>
  </div>
</template>