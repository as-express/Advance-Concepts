<script lang="ts" setup>
import PreloaderCircular from '@/views/components/ui/PreloaderCircular.vue'
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'

const props = defineProps<Props>()
const emit = defineEmits<Emit>()
interface Props {
  brands: any[]
}

const brands = ref(props.brands)
const isPreloader = ref(false)
const isDialogVisible = true
const { sendGet, sendPost } = senderRequest()

interface Emit {
  (e: 'close'): void
  (e: 'update:list'): void
}

const close = () => {
  emit('close')
  emit('update:list');
}

const fetchDelete = async (id: number) => {
  const { requestStatus, data } = <RequestResult>(
    await sendPost('shop/delete-ignore-brands-shop', {
      id,
    })
  )
  if (requestStatus) {
    brands.value = brands.value.filter((brand: any) => brand.id !== id)
  }
}

</script>

<template>
  <div>
    <VDialog
      v-model="isDialogVisible"
      class="align-center justify-center"
      min-width="300"
      max-width="600"
    >
      <DialogCloseBtn @click="close" />

      <VCardText class="pa-0" style="max-height: 350px">
        <div
          v-if="!isPreloader && props.brands.length === 0"
          class="text-center text-warning mb-5"
        >
          Нет брендов для просмотра/удаления
        </div>
        <VTable
          v-else-if="!isPreloader"
          class="table-border"
          style="border-bottom: 0"
        >
          <thead>
            <th>Название бренда</th>
            <th>Действие</th>
          </thead>
          <tbody class="text-center">
            <tr v-for="(brand, key) in brands" :key="key">
              <td>{{ brand.brandName }}</td>
              <td>
                <a class="text-link" @click="fetchDelete(brand.id)"
                  >Удалить бренд</a
                ><br />
              </td>
            </tr>
          </tbody>
        </VTable>
        <PreloaderCircular v-else />
      </VCardText>
      <VDivider />
    </VDialog>
  </div>
</template>
