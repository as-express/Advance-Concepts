import { ref } from 'vue'

const activeControllers = ref<Record<string, AbortController>>({})

export function useAbortController(requestId: string) {
  // Для более smooth user experience
  const handleNewRequest = () => {
    const currentController = activeControllers.value[requestId]

    if (currentController) {
      currentController.abort()
    }

    const newController = new AbortController()
    activeControllers.value[requestId] = newController
    return newController.signal
  }

  return { handleNewRequest }
}
