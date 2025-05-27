<template>
  <div>
    <VDialog v-model="isDialogVisible" scrollable persistent max-width="600">
      <DialogCloseBtn @click="close" />

      <VCard>
        <VCardItem class="pb-5">
          <VCardTitle>Диагностика магазина</VCardTitle>
        </VCardItem>
        <VDivider />

        <VCardText v-if="isPreloader" class="d-flex justify-center">
          <PreloaderCircular />
        </VCardText>

        <VCardText v-else>
          <VList>
            <VListItem>
              <VListItemTitle
                >Маркетплейс:
                <VChip :color="'info'">{{ data.type }}</VChip></VListItemTitle
              >
            </VListItem>
            <VListItem>
              <VListItemTitle
                >Статус авторизации:
                <VChip :color="data.authStatus ? 'success' : 'error'">{{
                  data.authStatus ? 'Активен' : 'Не активен'
                }}</VChip>
              </VListItemTitle>
            </VListItem>
            <VListItem v-if="data.freezings && data.freezings.length > 0">
              <VListItemTitle>
                <div v-if="lastFreeze" class="mb-2">
                  🧊 Последняя заморозка:
                  <VChip class="ml-2">
                    {{ formatDate(lastFreeze.createdDate) }} ({{
                      lastFreeze.user.name
                    }})
                  </VChip>
                </div>

                <div v-if="lastUnfreeze">
                  🔓 Последняя разморозка:
                  <VChip class="ml-2">
                    {{ formatDate(lastUnfreeze.createdDate) }} ({{
                      lastUnfreeze.user.name
                    }})
                  </VChip>
                </div>
              </VListItemTitle>
            </VListItem>

            <VListItem v-if="data.isUseXml">
              <VListItemTitle
                >Последняя отправка XML:
                <VChip color="info"
                  >{{ data.lastSentXml ? formatNumberToDate(data.lastSentXml)  : 'Давно' }}
                </VChip>
              </VListItemTitle>
            </VListItem>
            <VListItem>
              <VListItemTitle
                >Купленных городов:
                <VChip
                  :color="
                    data.boughtCities == shop?.cityCount || 0
                      ? 'success'
                      : 'error'
                  "
                  >{{ data.boughtCities ?? '0' }} / {{ shop?.cityCount || 0 }}
                </VChip></VListItemTitle
              >
            </VListItem>
            <VListItem>
              <VListItemTitle
                >Основной город:
                <VChip :color="data.mainCity ? 'success' : 'error'">{{
                  data.mainCity ?? 'Не указан'
                }}</VChip>
              </VListItemTitle>
            </VListItem>
            <VListItem>
              <VListItemTitle
                >KASPI отзывы:
                <VChip
                  :color="props.shop.isKaspiReviewsOn ? 'success' : 'error'"
                  >{{
                    props.shop.isKaspiReviewsOn ? 'Активен' : 'Не активен'
                  }}</VChip
                >
              </VListItemTitle>
            </VListItem>
            <VListItem v-if="props.shop.isKaspiReviewsOn">
              <VListItemTitle
                >Синхронизирвоано новых заказов за последний час:
                <VChip :color="'info'">{{ data.newSyncedOrdersCount }}</VChip>
              </VListItemTitle>
            </VListItem>
            <VListItem v-if="props.shop.isKaspiReviewsOn">
              <VListItemTitle
                >Сгенерировано сообщений за последний час:
                <VChip :color="'info'">{{ data.generatedMessagesCount }}</VChip>
              </VListItemTitle>
            </VListItem>
            <VListItem v-if="props.shop.isKaspiReviewsOn">
              <VListItemTitle
                >Отправлено сообщений за последний час:
                <VChip :color="'info'">{{ data.sentMessagesCount }}</VChip>
              </VListItemTitle>
            </VListItem>
            <VListItem v-if="props.shop.isKaspiReviewsOn">
              <VListItemTitle
                >Подвязанный номер:
                <VChip :color="'info'">{{
                  data.isActiveNumber ? 'Авторизован' : 'Не авторизован'
                }}</VChip>
              </VListItemTitle>
            </VListItem>
            <VDivider />
            <VListItem v-for="(value, key) in filteredStatuses" :key="key">
              <VListItemTitle
                >{{ statusLabels[key] }}
                <VChip
                  v-if="key === 'isFreezing'"
                  :color="value ? 'error' : 'success'"
                  >{{ value ? 'Заморожен' : 'Не заморожен' }}</VChip
                >
                <VChip v-else :color="value ? 'success' : 'error'">{{
                  value ? 'Включено' : 'Выключено'
                }}</VChip>
              </VListItemTitle>
            </VListItem>
            <VListItem v-if="data.externalXmlLink">
              <VListItemTitle>
                Ссылка на сторонний XML:
                <a
                  :href="data.externalXmlLink"
                  target="_blank"
                  style="text-decoration: none"
                >
                  <VChip color="info" class="ml-2 cursor-pointer" label>
                    Ссылка
                  </VChip>
                </a>
              </VListItemTitle>
            </VListItem>
            <VListItem v-if="data.externalXmlLink">
              <VListItemTitle
                >Последний раз синхронизировали сторонний XML:
                <VChip :color="'info'">{{
                  data.externalXmlLastParseTime
                }}</VChip>
              </VListItemTitle>
            </VListItem>
          </VList>
        </VCardText>

        <VCardText class="d-flex justify-end align-center">
          <VBtn color="secondary" variant="tonal" @click="close">
            Закрыть
          </VBtn>
        </VCardText>
      </VCard>
    </VDialog>
  </div>
</template>

<script lang="ts" setup>
import { ref, computed } from 'vue'
import DialogCloseBtn from '@core/components/DialogCloseBtn.vue'
import PreloaderCircular from '@/views/components/ui/PreloaderCircular.vue'
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'
import formatUtils from '@/shared/format.utils'

const { formatDate } = formatUtils()

const props = defineProps<{ shopId: number; shop: any }>()
const emit = defineEmits(['close', 'update'])

const isPreloader = ref(false)
const isDialogVisible = ref(true)
const data = ref<any>({})
const shopId = ref(props.shopId)
const shop = ref(props.shop)
const { sendGet } = senderRequest()

const statusLabels: Record<string, string> = {
  isActive: 'Статус магазина',
  isFreezing: 'Заморозка',
  isDownPrice: 'Понижение цен',
  isUpPrice: 'Повышение цен',
  isUsingExternalXml: 'Подключена ли функция интеграции со сторонним XML',
}

const filteredStatuses = computed(() => {
  return Object.keys(statusLabels).reduce((acc, key) => {
    if (key in data.value) acc[key] = data.value[key]
    return acc
  }, {} as Record<string, any>)
})

const close = () => {
  emit('close')
}

const lastFreeze = computed(() =>
  data?.value?.freezings?.find((f) => f.value === true),
)

const lastUnfreeze = computed(() =>
  data?.value?.freezings?.find((f) => f.value === false),
)

const updateFunctions = async () => {
  isPreloader.value = true
  const { requestStatus, data: responseData } = <RequestResult>(
    await sendGet('control/shop/check-health', {
      shopId: shopId.value,
      shopType: 'kaspi',
    })
  )
  if (requestStatus) {
    data.value = responseData
    emit('update')
  }
  isPreloader.value = false
}

const formatNumberToDate = (timestamp: string) => {
  const date = new Date(parseInt(timestamp));

  return date.toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
updateFunctions()
</script>
