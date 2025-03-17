<template>
    <v-container>
        <!-- Главный пост -->
        <v-row>
            <v-col cols="12">
                <v-card class="main-post" :to="'/post/' + blogs[0].id">
                    <v-img :src="blogs[0].image" height="300px" cover></v-img>
                    <v-card-title class="text-h5">{{ blogs[0].title }}</v-card-title>
                    <v-card-subtitle>{{ blogs[0].author }} • {{ blogs[0].date }}</v-card-subtitle>
                    <v-card-text>{{ blogs[0].excerpt }}</v-card-text>
                </v-card>
            </v-col>
        </v-row>

        <!-- Сетка с последними постами -->
        <v-row>
            <v-col v-for="blog in blogs.slice(1)" :key="blog.id" cols="12" md="4">
                <v-card :to="'/post/' + blog.id">
                    <v-img :src="blog.image" height="180px" cover></v-img>
                    <v-card-title class="text-h6">{{ blog.title }}</v-card-title>
                    <v-card-subtitle>{{ blog.author }} • {{ blog.date }}</v-card-subtitle>
                    <v-card-text>{{ blog.excerpt }}</v-card-text>
                </v-card>
            </v-col>
        </v-row>
    </v-container>
</template>

<script setup>
import { ref } from 'vue';

const blogs = ref([
    {
        id: 1,
        title: "Запуск Halyk Market в DEMETRA",
        author: "DEMETRA SYSTEMS",
        date: "Март",
        excerpt: "Бот доступен для всех продавцов Halyk Market и помогает автоматизировать управление ценами на платформе.",
        image: "https://smebanking.agency/club/wp-content/uploads/sites/7/2023/07/Halyk-logo_full-color_rgb.jpg",
    },
    {
        id: 2,
        title: "Рассылка Whatsapp для продавцов KASPI",
        author: "DEMETRA SYSTEMS",
        date: "Февраль",
        excerpt: "Доступна массовая рассылка для своих покупателей",
        image: "https://messaggio.com/wp-content/uploads/2022/12/Frame-465-1-1.png",
    },
    {
        id: 3,
        title: "Уведомления о поступлении заказа в Postomat теперь в WhatsApp",
        author: "DEMETRA SYSTEMS",
        date: "Январь",
        excerpt: "Автоматическое сообщение о поступлении заказа в ячейку постомата.",
        image: "https://lsm.kz/static/images/cdb49132-_IK_9349.jpg",
    },
    {
        id: 4,
        title: "Аналитика Товаров",
        author: "DEMETRA SYSTEMS",
        date: "",
        excerpt: "Аналитика товаров в KASPI на основе различных метрик.",
        image: "https://www.moysklad.kz/upload/iblock/735/4nnn7xh18fzpjvejrflopcr5cbdciz20/690x400_kaspi_kz.png",
    },
]);
</script>

<style scoped>
.main-post {
    border-radius: 12px;
    overflow: hidden;
}
</style>