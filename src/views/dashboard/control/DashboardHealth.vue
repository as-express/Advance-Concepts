<script lang="ts" setup>
import type { RequestResult } from '@/plugins/request'
import senderRequest from '@/plugins/request'
import PreloaderCircular from '@/views/components/ui/PreloaderCircular.vue'
import DateFormat from '@/views/components/resolvers/DateFormat.vue'

const {
  sendGet,
  sendPost,
} = senderRequest()

const isPreloader = ref(true)
const heartColor = ref('success')

const groupList = ref([])

const findError = (services: any) => {
  const findErrorIndex = services.findIndex((item: any) => item.errorCount > 0)
  if (findErrorIndex !== -1) {
    heartColor.value = 'error'

    return true
  }

  return false
}

const fetch = async () => {
  isPreloader.value = true

  const { requestStatus, data } = <RequestResult> await sendGet('health/get-list', {})
  if (requestStatus)
    groupList.value = data.list

  isPreloader.value = false
}

// fetch()

const panel = ref(null)

const resolveColor = (errorCount: number) => {
  if (errorCount > 0)
    return 'text-error'

  return 'text-success'
}

const clearServiceErrors = async (id: string) => {
  const { requestStatus } = <RequestResult> await sendPost('health/clear-service-errors', {
    id,
  })

  if (requestStatus) {
    heartColor.value = 'success'
    fetch()
  }
}

const clearServicesErrors = async () => {
  const { requestStatus } = <RequestResult> await sendPost('health/clear-services-errors', {})

  if (requestStatus) {
    heartColor.value = 'success'
    fetch()
  }
}
</script>

<template>
  <VCard class="pb-2">
    <VCardText class="pb-3">
      <h6 class="text-lg text-no-wrap font-weight-semibold d-flex align-center gap-3">
        <VIcon
          icon="tabler-heart-filled"
          :color="heartColor"
        />
        Здоровье DEMETRA
      </h6>
    </VCardText>

    <div v-if="!isPreloader">
      <VExpansionPanels
        v-model="panel"
      >
        <VExpansionPanel
          v-for="(group, indexGroup) in groupList"
          :key="indexGroup"
        >
          <VExpansionPanelTitle disable-icon-rotate>
            <span class="pl-2">{{ group.name }}</span>
            <template #actions>
              <div class="pr-2">
                <VIcon
                  :icon="`tabler-${findError(group.health) ? 'alert-circle' : 'check'}`"
                  :color="findError(group.health) ? 'error' : 'success'"
                />
              </div>
            </template>
          </VExpansionPanelTitle>
          <VExpansionPanelText>
            <VTable class="table-border border-b-0">
              <thead>
                <tr>
                  <th>Сервис</th>
                  <th>Обновлено</th>
                  <th>Ошибки</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="(service, indexService) in group.health"
                  :key="indexService"
                >
                  <td
                    :class="resolveColor(service.errorCount)"
                    class="font-weight-semibold"
                  >
                    <div class="d-flex align-center justify-space-between">
                      {{ service.name }}
                      <VIcon
                        class="text-link ml-2"
                        icon="tabler-wash-dryclean-off"
                        @click="clearServiceErrors(service.id)"
                      />
                    </div>
                  </td>
                  <td>
                    <DateFormat :date="service.updated" />
                  </td>
                  <td>{{ service.errorCount }} шт</td>
                </tr>
              </tbody>
            </VTable>
          </VExpansionPanelText>
        </VExpansionPanel>
      </VExpansionPanels>
      <VCardText
        class="pt-0 pb-2"
      >
        <a
          class="text-link text-sm"
          @click="clearServicesErrors"
        >Очистить все</a>
      </VCardText>
    </div>
    <div
      v-else
      class="pa-6"
    >
      <PreloaderCircular />
    </div>
  </VCard>
</template>

<style lang="css">
.v-expansion-panel__shadow {
  box-shadow: unset!important;
}
</style>
