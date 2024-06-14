<script lang="ts" setup></script>

<template>
  <section id="Tariffs" class="mb-12 pt-16">
    <div class="text-center mb-16">
      <div class="text-md-h4 text-h5 font-weight-bold">Наши тарифы</div>
      <div class="mt-2 text-secondary font-weight-semibold text-success">
        Наши тарифы подойдут как для малых магазинов, так и для крупных
      </div>
    </div>

    <VRow>
      <VCol cols="12" md="4">
        <VCard title="Для начинающих">
          <VCardText class="d-flex flex-column align-center gap-4">
            <div class="text-h6">До 20 товаров</div>
            <div class="text-secondary">10 000 ₸</div>
            <VBtn :to="{ name: 'register' }" class="pulse-btn-info mt-2">
              Подключить
            </VBtn>
          </VCardText>
        </VCard>
      </VCol>
      <VCol cols="12" md="4">
        <VCard title="START">
          <VCardText class="d-flex flex-column align-center gap-4">
            <div class="text-h6">До 50 товаров</div>
            <div class="text-secondary">30 000 ₸</div>
            <VBtn :to="{ name: 'register' }" class="pulse-btn-info mt-2">
              Подключить
            </VBtn>
          </VCardText>
        </VCard>
      </VCol>
      <VCol cols="12" md="4">
        <VCard title="LIGHT">
          <VCardText class="d-flex flex-column align-center gap-4">
            <div class="text-h6">До 100 товаров</div>
            <div class="text-secondary">35 000 ₸</div>
            <VBtn :to="{ name: 'register' }" class="pulse-btn-info mt-2">
              Подключить
            </VBtn>
          </VCardText>
        </VCard>
      </VCol>
      <VCol cols="12" md="4">
        <VCard title="MEDIUM">
          <VCardText class="d-flex flex-column align-center gap-4">
            <div class="text-h6">До 500 товаров</div>
            <div class="text-secondary">50 000 ₸</div>
            <VBtn :to="{ name: 'register' }" class="pulse-btn-info mt-2">
              Подключить
            </VBtn>
          </VCardText>
        </VCard>
      </VCol>
      <VCol cols="12" md="4">
        <VCard title="BUSINESS">
          <VCardText class="d-flex flex-column align-center gap-4">
            <div class="text-h6">До 1000 товаров</div>
            <div class="text-secondary">80 000 ₸</div>
            <VBtn :to="{ name: 'register' }" class="pulse-btn-info mt-2">
              Подключить
            </VBtn>
          </VCardText>
        </VCard>
      </VCol>
      <VCol cols="12" md="4">
        <VCard title="PRO">
          <VCardText class="d-flex flex-column align-center gap-4">
            <div class="text-h6">Свыше 1000 товаров</div>
            <div class="text-secondary">100 000 ₸</div>
            <VBtn :to="{ name: 'register' }" class="pulse-btn-info mt-2">
              Подключить
            </VBtn>
          </VCardText>
        </VCard>
      </VCol>
      <VCol cols="12" md="4"></VCol>
      <VCol cols="12" md="4">
        <VCard title="АНАЛИТИКА">
          <VCardText class="d-flex flex-column align-center gap-4">
            <div class="text-h6">Доступна скидка до 40%</div>
            <div class="text-secondary">50 000тг</div>
            <VBtn :to="{ name: 'register' }" class="pulse-btn-info mt-2">
              Подключить
            </VBtn>
          </VCardText>
        </VCard>
      </VCol>
    </VRow>
  </section>
</template>

<style lang="scss">
.v-timeline-divider__inner-dot {
  background-color: rgb(var(--v-theme-surface)) !important;
}
.v-expansion-panel-title {
  font-weight: 500 !important;
}
</style>
