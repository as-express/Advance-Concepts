<template>
  <VCard title="Инструкция пользования">
    <VDivider />
    <VCardText class="mt-0">
      <p class="font-weight-semibold">
        Найдём маржинальные товара из прайса EXCEL
      </p>
      <VTimeline
        align="start"
        justify="center"
        truncate-line="both"
        density="compact"
      >
        <VTimelineItem
          size="x-small"
          fill-dot
        >
          <template #icon>
            <div class="v-timeline-avatar-wrapper rounded-circle">
              <VAvatar size="x-small">
                <VIcon
                  size="16"
                  icon="tabler-number-1"
                  color="secondary"
                />
              </VAvatar>
            </div>
          </template>

          <span class="text-sm">
            <span>Для начала нажмите кнопку</span> <span class="text-success font-weight-semibold">"Добавить"</span>
          </span>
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
                  icon="tabler-number-2"
                  color="secondary"
                />
              </VAvatar>
            </div>
          </template>

          <span class="text-sm">
            <span>Загрузите прайс EXCEL</span>
          </span>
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
                  icon="tabler-number-3"
                  color="secondary"
                />
              </VAvatar>
            </div>
          </template>

          <span class="text-sm">
            <span>Определите столбцы</span> <span class="font-weight-semibold">"Название"</span> и <span class="font-weight-semibold">"Опт. цена"</span>
          </span>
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
                  icon="tabler-number-4"
                  color="secondary"
                />
              </VAvatar>
            </div>
          </template>

          <span class="text-sm">
            <span>Выберите города</span>
          </span>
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
                  icon="tabler-number-5"
                  color="secondary"
                />
              </VAvatar>
            </div>
          </template>

          <span class="text-sm">
            <span>Получите список товаров с маржинальностью первых мест, количеством отзывов</span>
          </span>
        </VTimelineItem>
      </VTimeline>
      <div class="pt-6 text-success">
        Узнайте что выгодно продавать кликом мыши.
      </div>
    </VCardText>
  </VCard>
</template>
