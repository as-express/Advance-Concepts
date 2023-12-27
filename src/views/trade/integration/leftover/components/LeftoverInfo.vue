<script lang="ts" setup>
import StatusBoolean from '@/views/components/resolvers/StatusBoolean.vue'
import DateFormat from '@/views/components/resolvers/DateFormat.vue'
import SwitchEditable from '@/views/components/editable/SwitchEditable.vue'

interface Props {
  leftover: {
    id: number
    productTotal: number
    productNotDetected: number
    productDetected: number
    productProcessing: number
    productPublished: number
    version: number
    handleStatus: boolean
    status: boolean
    created: Date
  }
}

const props = defineProps<Props>()

const status = ref(props.leftover.status)
</script>

<template>
  <VCardText>
    <div class="font-weight-semibold">
      Информация о товарах
    </div>
    <p
      v-if="props.leftover.productTotal > 0"
      class="text-sm pt-1 text-info"
    >
      {{ props.leftover.productNotDetected > 0 ? 'Внимание! Есть нераспознанные товары' : '&nbsp;' }}
    </p>
    <p
      v-else-if="props.leftover.handleStatus"
      class="text-sm pt-1 text-error"
    >
      В прайсе отсутствуют товары!
    </p>
    <p v-else>&nbsp;</p>
    <VTimeline
      align="start"
      justify="center"
      truncate-line="both"
      density="compact"
    >
      <!-- SECTION Timeline Item: Flight -->
      <VTimelineItem
        size="x-small"
        fill-dot
      >
        <template #icon>
          <div class="v-timeline-avatar-wrapper rounded-circle">
            <VAvatar size="x-small">
              <VIcon
                size="16"
                icon="tabler-clipboard-list"
                color="secondary"
              />
            </VAvatar>
          </div>
        </template>

        <div class="d-flex justify-space-between text-subtitle-2">
          <span class="font-weight-regular">
            Всего
          </span>
          <span>{{ props.leftover.productTotal }} шт</span>
        </div>
      </VTimelineItem>
      <VTimelineItem
        size="x-small"
        fill-dot
      >
        <template #icon>
          <div class="v-timeline-avatar-wrapper rounded-circle">
            <VAvatar size="x-small">
              <VIcon
                size="16"
                icon="tabler-progress-down"
                color="secondary"
              />
            </VAvatar>
          </div>
        </template>

        <div class="d-flex justify-space-between text-subtitle-2 text-secondary">
          <span class="font-weight-regular">
            В обработке
          </span>
          <span>{{ props.leftover.productProcessing }} шт</span>
        </div>
      </VTimelineItem>
      <VTimelineItem
        size="x-small"
        fill-dot
      >
        <template #icon>
          <div class="v-timeline-avatar-wrapper rounded-circle">
            <VAvatar size="x-small">
              <VIcon
                size="16"
                icon="tabler-check"
                color="success"
              />
            </VAvatar>
          </div>
        </template>

        <div class="d-flex justify-space-between text-subtitle-2 text-success">
          <span class="font-weight-regular">
            Опубликованы
          </span>
          <span>{{ props.leftover.productPublished }} шт</span>
        </div>
      </VTimelineItem>
      <VTimelineItem
        size="x-small"
        fill-dot
      >
        <template #icon>
          <div class="v-timeline-avatar-wrapper rounded-circle">
            <VAvatar size="x-small">
              <VIcon
                size="16"
                icon="tabler-circle"
                color="info"
              />
            </VAvatar>
          </div>
        </template>

        <div class="d-flex justify-space-between text-subtitle-2">
          <span class="font-weight-regular text-info">
            Распознаны
          </span>
          <RouterLink
            class="text-link"
            :to="{ name: 'trade-leftover-recognition-id', params: { id: props.leftover.id } }"
          >
            {{ props.leftover.productDetected }} шт
          </RouterLink>
        </div>
      </VTimelineItem>
      <VTimelineItem
        size="x-small"
        fill-dot
      >
        <template #icon>
          <div class="v-timeline-avatar-wrapper rounded-circle">
            <VAvatar size="x-small">
              <VIcon
                size="16"
                icon="tabler-x"
                color="warning"
              />
            </VAvatar>
          </div>
        </template>

        <div class="d-flex justify-space-between text-subtitle-2">
          <span class="font-weight-regular text-warning">
            Не распознаны
          </span>
          <RouterLink
            class="text-link"
            :to="{ name: 'trade-leftover-recognition-id', params: { id: props.leftover.id } }"
          >
            {{ props.leftover.productNotDetected }} шт
          </RouterLink>
        </div>
      </VTimelineItem>
      <VTimelineItem
        size="x-small"
        fill-dot
      >
        <template #icon>
          <div class="v-timeline-avatar-wrapper rounded-circle">
            <VAvatar size="x-small">
              <VIcon
                size="16"
                icon="tabler-versions"
              />
            </VAvatar>
          </div>
        </template>

        <div class="d-flex justify-space-between text-subtitle-2">
          <span class="font-weight-regular">
            Версия
          </span>
          {{ props.leftover.version }}
        </div>
      </VTimelineItem>
      <VTimelineItem
        size="x-small"
        fill-dot
      >
        <template #icon>
          <div class="v-timeline-avatar-wrapper rounded-circle">
            <VAvatar size="x-small">
              <VIcon
                size="16"
                icon="tabler-calendar"
              />
            </VAvatar>
          </div>
        </template>

        <div class="d-flex justify-space-between text-subtitle-2">
          <span class="font-weight-regular">
            Создан
          </span>
          <DateFormat :date="props.leftover.created" />
        </div>
      </VTimelineItem>
      <VTimelineItem
        size="x-small"
        fill-dot
      >
        <template #icon>
          <div class="v-timeline-avatar-wrapper rounded-circle">
            <VAvatar size="x-small">
              <VIcon
                size="16"
                icon="tabler-cpu"
                color="secondary"
              />
            </VAvatar>
          </div>
        </template>

        <div class="d-flex justify-space-between text-subtitle-2">
          <span class="font-weight-regular">
            Список товаров
          </span>
          <div :class="`text-${props.leftover.handleStatus ? 'success' : 'warning'}`">
            {{ props.leftover.handleStatus ? 'Обработан' : 'В обработке' }}
          </div>
        </div>
      </VTimelineItem>
      <VTimelineItem
        size="x-small"
        fill-dot
      >
        <template #icon>
          <div class="v-timeline-avatar-wrapper rounded-circle">
            <VAvatar size="x-small">
              <VIcon
                size="16"
                icon="tabler-check"
                color="secondary"
              />
            </VAvatar>
            <VTooltip
              location="top"
              transition="scale-transition"
              activator="parent"
            >
              Если отключить статус - товары будут сняты с продажи.<br>
              Если включить статус - товары будут выставлены на продажу.
            </VTooltip>
          </div>
        </template>

        <div class="d-flex justify-space-between text-subtitle-2">
          <span class="font-weight-regular">
            Статус
          </span>
          <SwitchEditable
            v-model:value="status"
            api="leftover/update-field"
            field="status"
            :payload="{ id: props.leftover.id }"
            type="switch"
          />
        </div>
      </VTimelineItem>
    </VTimeline>
  </VCardText>
</template>
