<script lang="ts" setup>
import PaymentBalance from '@/views/account/payment/PaymentBalance.vue'
import congoImg from '@/assets/images/illustrations/girl-presents.png'
</script>

<template>
  <VCard
    title="Статистика менеджеров"
  >
    <template #append>
      <div class="mt-n4 me-n2">
        <VBtn
          icon
          size="x-small"
          variant="plain"
          color="default"
        >
          <VIcon
            size="22"
            icon="tabler-dots-vertical"
          />
          <VMenu activator="parent">
            <VList>
              <VListItem
                v-for="(item, index) in ['KASPI', 'JMART']"
                :key="index"
                :value="index"
              >
                <VListItemTitle>{{ item }}</VListItemTitle>
              </VListItem>
            </VList>
          </VMenu>
        </VBtn>
      </div>
    </template>
    <VCardText>
      <VTable class="text-no-wrap">
        <thead>
          <tr>
            <th>Менеджер</th>
            <th>Принятые</th>
            <th>Выданные</th>
            <th>Отмененные</th>
            <th>Отзывы</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <RouterLink
                class="text-link"
                :to="{ name: 'dashboard' }"
              >
                Мадина
              </RouterLink>
            </td>
            <td class="text-info">
              129
            </td>
            <td class="text-success">
              32
              <div class="text-caption">
                1 239 000 ₸
              </div>
            </td>
            <td class="text-error">
              10
            </td>
            <td>
              <div class="d-flex gap-2">
                <div class="d-flex flex-column align-center">
                  <VIcon
                    icon="tabler-star-filled"
                    color="warning"
                    size="14"
                  />
                  <span class="text-caption">0</span>
                </div>
                <div class="d-flex flex-column align-center">
                  <VIcon
                    icon="tabler-star-filled"
                    color="warning"
                    size="14"
                  />
                  <span class="text-caption">2</span>
                </div>
                <div class="d-flex flex-column align-center">
                  <VIcon
                    icon="tabler-star-filled"
                    color="warning"
                    size="14"
                  />
                  <span class="text-caption">1</span>
                </div>
                <div class="d-flex flex-column align-center">
                  <VIcon
                    icon="tabler-star-filled"
                    color="warning"
                    size="14"
                  />
                  <span class="text-caption">12</span>
                </div>
                <div class="d-flex flex-column align-center">
                  <VIcon
                    icon="tabler-star-filled"
                    color="warning"
                    size="14"
                  />
                  <span class="text-caption">24</span>
                </div>
              </div>
            </td>
          </tr>
          <tr>
            <td>
              <RouterLink
                class="text-link"
                :to="{ name: 'dashboard' }"
              >
                Алексей
              </RouterLink>
            </td>
            <td class="text-info">
              63
            </td>
            <td class="text-success">
              29
              <div class="text-caption">
                2 198 500 ₸
              </div>
            </td>
            <td class="text-error">
              0
            </td>
            <td>
              <div class="d-flex gap-2">
                <div class="d-flex flex-column align-center">
                  <VIcon
                    icon="tabler-star-filled"
                    color="warning"
                    size="14"
                  />
                  <span class="text-caption">10</span>
                </div>
                <div class="d-flex flex-column align-center">
                  <VIcon
                    icon="tabler-star-filled"
                    color="warning"
                    size="14"
                  />
                  <span class="text-caption">22</span>
                </div>
                <div class="d-flex flex-column align-center">
                  <VIcon
                    icon="tabler-star-filled"
                    color="warning"
                    size="14"
                  />
                  <span class="text-caption">11</span>
                </div>
                <div class="d-flex flex-column align-center">
                  <VIcon
                    icon="tabler-star-filled"
                    color="warning"
                    size="14"
                  />
                  <span class="text-caption">12</span>
                </div>
                <div class="d-flex flex-column align-center">
                  <VIcon
                    icon="tabler-star-filled"
                    color="warning"
                    size="14"
                  />
                  <span class="text-caption">54</span>
                </div>
              </div>
            </td>
          </tr>
          <tr
            style="background:rgba(0, 0, 0, 0.15);"
          >
            <td
              class="text-subtitle-2"
            >
              Итого
            </td>
            <td>
              192
            </td>
            <td>
              61
            </td>
            <td>
              10
            </td>
            <td>
              <div class="d-flex gap-2">
                <div class="d-flex flex-column align-center">
                  <VIcon
                    icon="tabler-star-filled"
                    color="warning"
                    size="14"
                  />
                  <span class="text-caption">10</span>
                </div>
                <div class="d-flex flex-column align-center">
                  <VIcon
                    icon="tabler-star-filled"
                    color="warning"
                    size="14"
                  />
                  <span class="text-caption">24</span>
                </div>
                <div class="d-flex flex-column align-center">
                  <VIcon
                    icon="tabler-star-filled"
                    color="warning"
                    size="14"
                  />
                  <span class="text-caption">12</span>
                </div>
                <div class="d-flex flex-column align-center">
                  <VIcon
                    icon="tabler-star-filled"
                    color="warning"
                    size="14"
                  />
                  <span class="text-caption">24</span>
                </div>
                <div class="d-flex flex-column align-center">
                  <VIcon
                    icon="tabler-star-filled"
                    color="warning"
                    size="14"
                  />
                  <span class="text-caption">78</span>
                </div>
              </div>
            </td>
          </tr>
        </tbody>
      </VTable>
    </VCardText>
  </VCard>
</template>
