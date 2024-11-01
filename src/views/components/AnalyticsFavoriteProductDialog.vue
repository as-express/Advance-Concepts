<script setup lang="ts">
import { ref, reactive, watch, computed } from 'vue';
import DateFormat from '@/views/components/resolvers/DateFormat.vue';
import formatUtils from '@/shared/format.utils';
import senderRequest, { RequestResult } from '@/shared/request';
import { getUserData } from '@/app/router/utils';

const dialog = ref(false);
const searchQuery = ref(''); 
const userData = reactive(getUserData());
const { formatNumber } = formatUtils();
const { sendDelete } = senderRequest();

interface Props {
    rows: Array<any>,
    showFavoriteProduct: boolean;
}

const props = defineProps<Props>();

const emit = defineEmits<{
    (e: 'handleFavoriteProducts', value: boolean): void;
    (e: 'fetch-favorites'): void;
}>();

watch(() => props.showFavoriteProduct, (newValue) => {
    dialog.value = newValue;
});

const toggleCloseDialog = () => {
    dialog.value = false;
    emit('handleFavoriteProducts', false);
};

const deleteFavorite = async (productId: string) => {
    const payload = { partnerId: userData.partnerId, productId: parseInt(productId) };
    const { requestStatus } = <RequestResult>await sendDelete('/product-analytics/favorite-product/delete', payload);
    if (requestStatus) {
        emit('fetch-favorites');
    }
};

const filteredRows = computed(() => {
    return props.rows.filter(row => {
        const idMatch = row.id.toString().includes(searchQuery.value);
        const nameMatch = row.name.toLowerCase().includes(searchQuery.value.toLowerCase());
        return idMatch || nameMatch;
    });
});

</script>

<template>
    <div class="text-center pa-4">
        <v-dialog v-model="dialog" transition="dialog-bottom-transition" fullscreen>
            <v-card>
                <div class="d-flex justify-space-between align-center px-4 py-2">
                    <h2 class="text-center flex-grow-1 m-0">Избранные товары</h2>
                    <VBtn icon="mdi-close" @click="toggleCloseDialog" rounded="lg"></VBtn>
                </div>
                <div class="mx-4">
                    <v-text-field v-model="searchQuery" label="Поиск" class="my-2" dense hide-details
                        prepend-icon="mdi-magnify"></v-text-field>
                </div>
                <br />
                <VTable density="dense">
                    <thead class="text-no-wrap">
                        <tr>
                            <th scope="col">Товар</th>
                            <th scope="col">Категория</th>
                            <th scope="col">Бренд</th>
                            <th scope="col">Цена</th>
                            <th scope="col">Продавцы</th>
                            <th scope="col">Продажи за 14 д.</th>
                            <th scope="col">Оборот за 14 д.</th>
                            <th scope="col">Отзывы</th>
                            <th scope="col">Рейтинг</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="row in filteredRows" :key="row.id">
                            <td style="max-width:280px">
                                <div class="d-flex align-center">
                                    <div class="mr-3">
                                        <VIcon color="#FDD835" @click="deleteFavorite(row.id)" class="clickable"
                                            size="x-large">
                                            mdi-star
                                        </VIcon>
                                    </div>
                                    <div class="mr-3">
                                        <VAvatar rounded="sm" size="54">
                                            <VImg :src="row.thumbnailUrl" />
                                        </VAvatar>
                                    </div>
                                    <div>
                                        <div>
                                            <a :href="`https://kaspi.kz/shop/p/p-${row.id}`" target="_blank"
                                                class="text-link font-weight-semibold">
                                                {{ row.name }}
                                            </a>
                                            <div class="text-caption mt-1 text-secondary">
                                                <div>
                                                    {{ row.id }}
                                                </div>
                                                <DateFormat :date="row.updated" />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </td>
                            <td>
                                <div class="text-standart-theme">{{ row.categoryName }}</div>
                                <div class="mt-1 text-caption">{{ row.categoryRootName }}</div>
                                <div class="text-caption">Комиссия: {{ row.commission }}% / {{ row.commissionPromo }}%
                                </div>
                            </td>
                            <td>
                                <div v-if="row.brandName" class="text-no-wrap">{{ row.brandName }}</div>
                                <div v-else class="text-secondary">Неизвестен</div>
                            </td>
                            <td class="text-no-wrap">
                                <span v-if="row.sellerCount > 0">{{ formatNumber(row.price) }} ₸</span>
                                <span v-else class="text-error">Нет продавцов</span>
                            </td>
                            <td class="text-sm">{{ row.sellerCount }}</td>
                            <td>{{ row.orderCount }}</td>
                            <td>{{ formatNumber(row.price * row.orderCount) }} ₸</td>
                            <td>{{ row.reviewCount }}</td>
                            <td>
                                <div class="d-flex align-center flex-column">
                                    <span>{{ row.rating }}</span>
                                </div>
                            </td>
                        </tr>
                    </tbody>
                </VTable>
            </v-card>
        </v-dialog>
    </div>
</template>
