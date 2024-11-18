<script setup lang="ts">
import { ref, computed } from 'vue'
// const toggles = ref([ true, false])
const isTurboOn = computed(() => mode.value === 'turbo')
const isTurboPlusOn = computed(() => mode.value === 'turboPlus')

const mode = ref('turbo')
const handleToggleChange = (newMode: string) => {
  if (mode.value === newMode) {
    // Если текущий режим уже активен, не делаем ничего
    return
  }
  mode.value = newMode
}

const prices = ref<Record<string, Array<string>>>({
  // standard: [
  //   '10 000 ₸',
  //   '30 000 ₸',
  //   '35 000 ₸',
  //   '50 000 ₸',
  //   '80 000 ₸',
  //   '100 000 ₸',
  //   '50 000тг',
  // ],
  turbo: [
    '10 000 ₸',
    '30 000 ₸',
    '35 000 ₸',
    '50 000 ₸',
    '80 000 ₸',
    '100 000 ₸',
    '20 000 ₸',
    '50 000 ₸',
  ],
  turboPlus: [
    '20 000 ₸',

    '60 000 ₸',
    '70 000 ₸',
    '100 000 ₸',
    '160 000 ₸',
    '200 000 ₸',
    '20 000 ₸',
    '50 000 ₸',

    // '30 000 ₸',
    // '90 000 ₸',
    // '105 000 ₸',
    // '150 000 ₸',
    // '240 000 ₸',
    // '300 000 ₸',
    // '150 000тг',
  ],
})

const currentPrice = computed(() => {
  return prices.value[mode.value]
})
</script>

<template>
  <section id="Tariffs" class="mb-12 pt-16">
    <div class="text-center mb-16">
      <div class="text-md-h4 text-h5 font-weight-bold">Наши тарифы</div>
      <div class="mt-2 text-secondary font-weight-semibold text-success">
        Наши тарифы подойдут как для малых магазинов, так и для крупных
      </div>
    </div>

    <div class="rounded-xl" cols="12" md="4">
      <div class="text-center" title="Speed">
        <div
          class="d-flex justify-evenly align-center rounded custom-color max-w-fit m-auto"
        >
          <!-- <VCol cols="3">
            <VCardText class="d-flex flex-column align-center gap-4">
              <div class="text-h6">STANDARD</div>
              <div>
                <label class="switch">
                  <input
                    type="checkbox"
                     :disabled="mode === 'standard'"
                    :checked="mode === 'standard'"
                    @change="handleToggleChange('standard')"
                  />
                  <span class="slider"></span>
                </label>
                <p>{{ toggles[0] ? 'ON' : 'OFF' }}</p>
              </div>
            </VCardText>

          </VCol> -->

          <VCol cols="3">
            <VCardText class="d-flex flex-column align-center gap-4">
              <div class="text-xl">TURBO</div>
              <div>
                <label class="switch">
                  <input
                    type="checkbox"
                    :disabled="mode === 'turbo'"
                    :checked="mode === 'turbo'"
                    @change="handleToggleChange('turbo')"
                  />
                  <span class="slider"></span>
                </label>
                <p>{{ isTurboOn ? 'ON' : 'OFF' }}</p>
              </div>
            </VCardText>
          </VCol>
          <VCol cols="3">
            <VCardText class="d-flex flex-column align-center gap-4">
              <div class="text-xl">TURBO+</div>
              <div>
                <label class="switch">
                  <input
                    type="checkbox"
                    :disabled="mode === 'turboPlus'"
                    :checked="mode === 'turboPlus'"
                    @change="handleToggleChange('turboPlus')"
                  />
                  <span class="slider"></span>
                </label>
                <p>{{ isTurboPlusOn ? 'ON' : 'OFF' }}</p>
              </div>
            </VCardText>
          </VCol>
        </div>
      </div>
    </div>
    <div class="text-center mt-2 mb-10">
      <div class="text-secondary font-weight-semibold text-success text-center">
        <span v-if="mode === 'turbo'"
          >Средняя скорость бота от 3 до 5 минут</span
        >
        <span v-else>Средняя скорость бота от 1 до 3 минут</span>
      </div>
    </div>

    <VRow>
      <VCol cols="12" md="4">
        <VCard title="Для начинающих">
          <VCardText class="d-flex flex-column align-center gap-4">
            <div class="text-xl">До 20 товаров</div>
            <div class="text-secondary">{{ currentPrice[0] }}</div>
            <VBtn :to="{ name: 'register' }" class="pulse-btn-info mt-2">
              Подключить
            </VBtn>
          </VCardText>
        </VCard>
      </VCol>
      <VCol cols="12" md="4">
        <VCard title="START">
          <VCardText class="d-flex flex-column align-center gap-4">
            <div class="text-xl">До 50 товаров</div>
            <div class="text-secondary">{{ currentPrice[1] }}</div>
            <VBtn :to="{ name: 'register' }" class="pulse-btn-info mt-2">
              Подключить
            </VBtn>
          </VCardText>
        </VCard>
      </VCol>
      <VCol cols="12" md="4">
        <VCard title="LIGHT">
          <VCardText class="d-flex flex-column align-center gap-4">
            <div class="text-xl">До 100 товаров</div>
            <div class="text-secondary">{{ currentPrice[2] }}</div>
            <VBtn :to="{ name: 'register' }" class="pulse-btn-info mt-2">
              Подключить
            </VBtn>
          </VCardText>
        </VCard>
      </VCol>
      <VCol cols="12" md="4">
        <VCard title="MEDIUM">
          <VCardText class="d-flex flex-column align-center gap-4">
            <div class="text-xl">До 500 товаров</div>
            <div class="text-secondary">{{ currentPrice[3] }}</div>
            <VBtn :to="{ name: 'register' }" class="pulse-btn-info mt-2">
              Подключить
            </VBtn>
          </VCardText>
        </VCard>
      </VCol>
      <VCol cols="12" md="4">
        <VCard title="BUSINESS">
          <VCardText class="d-flex flex-column align-center gap-4">
            <div class="text-xl">До 1000 товаров</div>
            <div class="text-secondary">{{ currentPrice[4] }}</div>
            <VBtn :to="{ name: 'register' }" class="pulse-btn-info mt-2">
              Подключить
            </VBtn>
          </VCardText>
        </VCard>
      </VCol>
      <VCol cols="12" md="4">
        <VCard title="PRO">
          <VCardText class="d-flex flex-column align-center gap-4">
            <div class="text-xl">Свыше 1000 товаров</div>
            <div class="text-secondary">{{ currentPrice[5] }}</div>
            <VBtn :to="{ name: 'register' }" class="pulse-btn-info mt-2">
              Подключить
            </VBtn>
          </VCardText>
        </VCard>
      </VCol>
      <VCol cols="12" md="4">
        <VCard title="Отзывы в KASPI">
          <VCardText class="d-flex flex-column align-center gap-4">
            <div class="text-xl">Улучшим ваш рейтинг</div>
            <div class="text-secondary">{{ currentPrice[6] }}</div>
            <VBtn :to="{ name: 'register' }" class="pulse-btn-info mt-2">
              Подключить
            </VBtn>
          </VCardText>
        </VCard>
      </VCol>
      <!-- <VCol cols="12" md="4"></VCol>  -->
      <VCol cols="12" md="4">
        <VCard title="АНАЛИТИКА">
          <VCardText class="d-flex flex-column align-center gap-4">
            <div class="text-xl">Доступна скидка до 40%</div>
            <div class="text-secondary">{{ currentPrice[7] }}</div>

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

/* Стили для тумблер-переключателя */
.switch {
  position: relative;
  display: inline-block;
  width: 40px;
  height: 20px;
}

.switch input {
  opacity: 0;
  width: 0;
  height: 0;
}

.slider {
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: #ccc;
  transition: 0.4s;
  border-radius: 20px;
}

.slider:before {
  position: absolute;
  content: '';
  height: 14px;
  width: 14px;
  left: 3px;
  bottom: 3px;
  background-color: white;
  transition: 0.4s;
  border-radius: 50%;
}

input:checked + .slider {
  background-color: #2196f3;
}

input:checked + .slider:before {
  transform: translateX(20px);
}
.custom-color {
  background-color: rgb(var(--v-theme-surface)) !important;
}
</style>
