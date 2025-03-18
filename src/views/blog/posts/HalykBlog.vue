<template>
  <v-container>
    <v-row justify="center">
      <v-col cols="12" md="8">
        <v-card class="pa-6">
          <v-card-title class="text-h4 font-weight-bold">
            Как мы в DEMETRA запустили Halyk Bot для Halyk Market и что из этого вышло
          </v-card-title>
          <v-card-subtitle class="text-grey-darken-1">
            Опубликовано: {{ publishDate }}
          </v-card-subtitle>
          <v-divider class="my-4"></v-divider>

          <v-img src="https://smebanking.agency/club/wp-content/uploads/sites/7/2023/07/Halyk-logo_full-color_rgb.jpg" class="rounded mb-4" height="300px" cover></v-img>

          <v-card-text>
            <p>
              В компании <strong>DEMETRA</strong> мы всегда стремимся к инновациям и созданию решений, которые упрощают жизнь пользователей. 
              Один из наших новых проектов — <strong>Halyk Bot</strong> для <strong>Halyk Market</strong>, предназначенный для автоматизации управления ценами на платформе. 
              В этом посте мы расскажем, почему мы решили его создать, как он работает и какие перспективы у проекта.
            </p>

            <h3 class="text-h5 font-weight-medium mt-6">Зачем нужен Halyk Bot?</h3>
            <p>
              Конкуренция на маркетплейсах высока, и цены на товары меняются ежедневно. Чтобы продавцы могли оперативно реагировать на изменения рынка, 
              мы создали инструмент, который автоматически корректирует цены, делая товары более конкурентоспособными и прибыльными.
            </p>

            <h3 class="text-h5 font-weight-medium mt-6">Как работает бот?</h3>
            <ul>
              <li>Мониторит цены конкурентов на Halyk Market.</li>
              <li>Автоматически повышает или понижает цены на товары.</li>
              <li>Настраивает оптимальные цены с учетом минимальных и максимальных пределов.</li>
            </ul>

            <h3 class="text-h5 font-weight-medium mt-6">Преимущества использования Halyk Bot</h3>
            <ul>
              <li><strong>Экономия времени</strong>: автоматизация рутинных задач.</li>
              <li><strong>Повышение конкурентоспособности</strong>: быстрая реакция на изменения рынка.</li>
              <li><strong>Снижение риска ошибок</strong>: минимизация ошибок, связанных с человеческим фактором.</li>
            </ul>

            <h3 class="text-h5 font-weight-medium mt-6">Какие перспективы?</h3>
            <p>
              Halyk Bot уже приносит пользу продавцам, помогая им эффективно управлять ценами и увеличивать доходы. В будущем мы планируем расширить функционал, 
              добавить интеграции с другими платформами.
            </p>

            <h3 class="text-h5 font-weight-medium mt-6">Выводы</h3>
            <p>
              Запуск Halyk Bot для <strong>Halyk Market</strong> стал важным шагом для <strong>DEMETRA</strong> в сфере автоматизации торговли. 
              Мы уверены, что такие технологии помогут продавцам успешнее конкурировать и повышать доходы. 
              Мы продолжаем развивать проект и будем рады обратной связи от пользователей!
            </p>
          </v-card-text>

          <v-divider class="my-4"></v-divider>
          <v-card-actions>
            <v-btn color="primary" @click="$router.push('/blog')">Вернуться к блогам</v-btn>
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup>
import { ref } from 'vue';

const publishDate = ref('3 марта 2025');
</script>
