<template>
    <v-container>
      <v-row justify="center">
        <v-col cols="12" md="8">
          <v-card class="pa-6">
            <v-card-title class="text-h4 font-weight-bold">
              Поступление заказа в Postomat
            </v-card-title>
            <v-card-subtitle class="text-grey-darken-1">
              Опубликовано: {{ publishDate }}
            </v-card-subtitle>
            <v-divider class="my-4"></v-divider>
  
            <v-img src="https://lsm.kz/static/images/cdb49132-_IK_9349.jpg" class="rounded mb-4" height="300px" cover></v-img>
  
            <v-card-text>
              <p>
                В компании <strong>DEMETRA</strong> мы постоянно работаем над улучшением партнерского опыта. 
                Теперь партнеры, у которых включена функция <strong>"Kaspi отзывы"</strong>, могут отправлять автоматическое сообщение о поступлении заказа в ячейку постомата через <strong>WhatsApp</strong>.
              </p>
  
              <h3 class="text-h5 font-weight-medium mt-6">Как это работает?</h3>
              <ul>
                <li>После поступления заказа в постомат клиенту отправляется уведомление в WhatsApp.</li>
                <li>Благодаря интеграции с системой постоматов, информация передаётся мгновенно.</li>
              </ul>
  
              <h3 class="text-h5 font-weight-medium mt-6">Почему это удобно?</h3>
              <p>
                Такой подход снижает вероятность того, что ваш покупатель пропустит важное уведомление, 
                ускоряет процесс получения заказа и делает взаимодействие с сервисом более удобным.
              </p>
  
              <h3 class="text-h5 font-weight-medium mt-6">Что дальше?</h3>
              <p>
                Мы планируем расширять функционал уведомлений, добавляя дополнительные напоминания и поддержку новых каналов связи.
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
  