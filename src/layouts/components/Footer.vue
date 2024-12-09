<template>
  <div class="h-100 d-flex align-center justify-space-between">
    <!-- 👉 Footer: left content -->
    <span class="d-flex align-center">
      Сделано с любовью
      <VIcon icon="tabler-heart" color="error" size="1.25rem" class="mx-1" />
      {{ new Date().getFullYear() }}
    </span>
    <!-- 👉 Footer: right content -->
    <span class="d-md-flex gap-x-4 text-primary d-none">
      <RouterLink v-if="1 === 2" :to="{ name: 'faq' }">Помощь</RouterLink>
      <RouterLink :to="{ name: 'policy' }" target="_blank">Оферта</RouterLink>
      <RouterLink :to="{ name: 'payment-policy' }" target="_blank">Политика оплаты</RouterLink>
      <RouterLink :to="{ name: 'privacy-policy' }" target="_blank">
        Политика конфиденциальности</RouterLink>
    </span>
  </div>
</template>
