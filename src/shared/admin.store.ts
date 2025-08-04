import { ref } from 'vue'
import { defineStore } from 'pinia'

export const useAdminStore = defineStore('adminStore', () => {
  const snapShotStatsData = ref({})

  const setSnapShotStatsData = (data) => (snapShotStatsData.value = data)

  return {
    snapShotStatsData,
    setSnapShotStatsData,
  }
})
