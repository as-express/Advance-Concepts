<script setup lang="ts">
import type { ProductVisibleElements } from '@/views/trade/product/types'

interface Props {
  moduleVisibleElements: ProductVisibleElements
}

const props = defineProps<Props>()
</script>

<template>
  <thead>
    <tr>
      <th
        scope="col"
        style="width:8%;"
      >
        Город / место
      </th>
      <th
        v-if="props.moduleVisibleElements.leftover"
        scope="col"
        style="width:10%;"
      >
        Остатки / Поставщики
      </th>
      <th
        scope="col"
        style="width:10%;"
      >
        <div class="d-flex gap-1">
          <span>Цена 1 место</span>
          <div v-if="props.moduleVisibleElements.preOrder">
            <span>/</span>
            <span> предзаказ</span>
          </div>
        </div>
      </th>
      <th
        v-if="props.moduleVisibleElements.provPrice"
        scope="col"
        style="width:10%;"
      >
        <div>
          Опт.цена
          <VTooltip
            location="top"
            transition="scale-transition"
            activator="parent"
          >
            <span>Оптовая цена - за которую Вы покупаете товар<br>Укажите опт.цену, чтобы видеть маржу</span>
          </VTooltip>
        </div>
      </th>
      <th
        scope="col"
        style="width:16%;"
      >
        <div class="d-flex gap-1">
          <span>Цена</span>
          <div v-if="props.moduleVisibleElements.margin">
            <span>/</span>
            <span> маржа</span>
          </div>
        </div>
      </th>
      <th
        scope="col"
        style="width:16%;"
      >
        <div class="d-flex gap-1">
          <span>Мин.цена</span>
          <VTooltip
            location="top"
            transition="scale-transition"
            activator="parent"
          >
            <span>Минимальная цена - ниже которой бот не опустит цену<br>Маржа - чистая прибыль с учетом комиссии KASPI</span>
          </VTooltip>
          <div v-if="props.moduleVisibleElements.margin">
            <span>/</span>
            <span> маржа</span>
          </div>
        </div>
      </th>
      <th
        v-if="props.moduleVisibleElements.maxPrice"
        scope="col"
        style="width:10%;"
      >
        <div>
          Макс.цена
          <VTooltip
            location="top"
            transition="scale-transition"
            activator="parent"
          >
            <span>Максимальная цена - выше которой, бот не поднимет цену<br>Также если Вы продаете товар одни, бот поставит макс.цену</span>
          </VTooltip>
        </div>
      </th>
      <th
        v-if="props.moduleVisibleElements.pickups"
        scope="col"
        style="width:20%;"
      >
        Точки продаж
      </th>
      <th
        scope="col"
        style="width:10%;"
      >
        <div class="d-flex gap-1">
          <span> Подн.цены</span>
          <div v-if="props.moduleVisibleElements.rrc">
            <span>/</span>
            <span> РРЦ</span>
          </div>
          <div v-if="props.moduleVisibleElements.step">
            <span>/</span>
            <span> Шаг</span>
          </div>
        </div>
      </th>
    </tr>
  </thead>
</template>
