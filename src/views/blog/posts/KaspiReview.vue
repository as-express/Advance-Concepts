<template>
    <v-container>
      <v-row justify="center">
        <v-col cols="12" md="8">
          <v-card class="pa-6">
            <v-card-title class="text-h4 font-weight-bold">
              Рассылка WhatsApp для продавцов KASPI
            </v-card-title>
            <v-card-subtitle class="text-grey-darken-1">
              Опубликовано: {{ publishDate }}
            </v-card-subtitle>
            <v-divider class="my-4"></v-divider>
  
            <v-img src="https://messaggio.com/wp-content/uploads/2022/12/Frame-465-1-1.png" class="rounded mb-4" height="300px" cover></v-img>
  
            <v-card-text>
              <p>
                В компании <strong>DEMETRA</strong> мы продолжаем разрабатывать решения, которые помогают бизнесу автоматизировать процессы и увеличивать продажи. 
                Наш новый сервис — <strong>WhatsApp-рассылка</strong> для продавцов <strong>KASPI</strong> — создан для удобного и быстрого взаимодействия с клиентами.
              </p>
  
              <h3 class="text-h5 font-weight-medium mt-6">Почему это важно?</h3>
              <p>
                В современном e-commerce важна скорость ответа и вовлеченность клиентов. 
                Продавцы KASPI ежедневно получают множество заказов, и оперативная коммуникация через популярный мессенджер делает процесс обслуживания проще и эффективнее.
              </p>
  
              <h3 class="text-h5 font-weight-medium mt-6">Как это работает?</h3>
              <ul>
                <li>Автоматическая отправка сообщений клиентам по их заказам;</li>
                <li>Напоминания о статусе заказов, оплате и доставке;</li>
                <li>Гибкие настройки таргетинга по клиентской базе.</li>
              </ul>
              <p>
                Благодаря интеграции с <strong>KASPI</strong>, наша система позволяет продавцам отправлять важную информацию клиентам, не отвлекаясь от управления бизнесом.
              </p>
  
              <h3 class="text-h5 font-weight-medium mt-6">Перспективы проекта</h3>
              <p>
                Уже сейчас сервис помогает продавцам увеличивать продажи и улучшать клиентский сервис. 
                В ближайших планах — расширение функционала, включая аналитику взаимодействий и AI-ассистента для персонализированных рекомендаций.
              </p>
  
              <h3 class="text-h5 font-weight-medium mt-6">Выводы</h3>
              <p>
                Запуск WhatsApp-рассылки для продавцов KASPI стал важным шагом в развитии digital-решений от <strong>DEMETRA</strong>. 
                Мы продолжаем работать над улучшением сервиса и будем рады вашей обратной связи!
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
  