<script setup lang="ts">
import { ref, watch, onMounted, onBeforeUnmount, computed, defineProps, defineEmits } from 'vue'
import { VBtn, VPagination, VTextField } from 'vuetify/components'

const props = defineProps({
  totalPages: {
    type: Number,
    required: true,
  },
  currentPage: {
    type: Number,
    default: 1,
  },
  totalVisible: {
    type: Number,
    default: 5,
  },
  paginationProps: {
    type: Object,
    default: () => ({}),
  },
})

const emit = defineEmits(['update:currentPage'])

const localCurrentPage = ref(props.currentPage)
const inputPage = ref(props.currentPage)
const errorMessages = ref<string[]>([])
const isMobile = ref(false)

watch(
  () => props.currentPage,
  (newValue) => {
    localCurrentPage.value = newValue
    inputPage.value = newValue
  }
)

watch(localCurrentPage, (newValue) => {
  emit('update:currentPage', newValue)
})

const checkIfMobile = () => {
  isMobile.value = window.innerWidth < 768
}

onMounted(() => {
  checkIfMobile()
  window.addEventListener('resize', checkIfMobile)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', checkIfMobile)
})

const onPageChange = (page: number) => {
  localCurrentPage.value = page
  inputPage.value = page
}

const goToPage = () => {
  if (inputPage.value < 1 || inputPage.value > props.totalPages) {
    errorMessages.value = ['Некорректный номер страницы.']
  } else {
    localCurrentPage.value = inputPage.value
    errorMessages.value = []
  }
}

const validateInputPage = () => {
  if (inputPage.value < 1) inputPage.value = 1
  else if (inputPage.value > props.totalPages) inputPage.value = props.totalPages
}

const validatePage = (value: number) => {
  if (value < 1 || value > props.totalPages) return `Введите номер от 1 до ${props.totalPages}`
  return true
}
</script>

<template>
  <div class="custom-pagination">
    <VPagination
      v-model="localCurrentPage"
      :length="totalPages"
      :total-visible="totalVisible"
      size="small"
      v-bind="paginationProps"
      @input="onPageChange"
    />

    <div class="input-container">
      <VTextField
        v-model.number="inputPage"
        class="page-input"
        :rules="[validatePage]"
        :error-messages="errorMessages"
        type="number"
        min="1"
        :max="totalPages"
        dense
        hide-details
        @keyup.enter="goToPage"
        @blur="validateInputPage"
      />

      <span class="text-disabled">из {{ totalPages }}</span>
    </div>

    <VBtn
      v-if="isMobile"
      size="small"
      color="primary"
      class="go-to-page-button"
      @click="goToPage"
    >
      Перейти
    </VBtn>
  </div>
</template>

<style scoped>
.custom-pagination {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  max-width: 100%;
}

.input-container {
  display: flex;
  justify-content: space-between;
  width: 100%;
  align-items: center;
  gap: 0.5rem;
}

.page-input {
  width: 100px;
}

.text-disabled {
  margin-left: 0.5rem;
}

.go-to-page-button {
  display: flex;
  justify-content: center;
  align-items: center;
  text-align: center;
}

@media (max-width: 768px) {
  .custom-pagination {
    flex-direction: column;
    align-items: start;
  }

  .input-container {
    justify-content: space-between;
    width: 100%;
    margin-bottom: 1rem; /* Add margin below input container to separate from the button */
  }

  .page-input,
  .text-disabled {
    flex: 1 1 50%;
    box-sizing: border-box;
  }

}

@media (min-width: 768px) {
  .custom-pagination {
    flex-direction: row;
    align-items: center;
    justify-content: space-between; /* Ensure pagination and input container are spaced correctly */
  }

  .input-container {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-left: 1rem; /* Optional spacing between pagination and input container */
  }

  .page-input {
    width: 100px;
  }

  .text-disabled {
    margin-left: 0.5rem;
  }
}
</style>
