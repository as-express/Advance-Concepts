<script lang="ts" setup>
import VuePictureCropper, { cropper } from 'vue-picture-cropper'
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'
import DialogCloseBtn from '@core/components/DialogCloseBtn.vue'
import { CDN_URL } from '@/shared/consts'
import { getUserData, updateUserData } from '@/app/router/utils'
import SubmitBtn from '@/views/components/ui/buttons/SubmitBtn.vue'

const props = defineProps({
  avatar: {
    type: String,
    default: null,
    required: false,
  },
})

const {
  sendPostFormData,
} = senderRequest()

const fileInput = ref()
const uploadInput = ref<HTMLInputElement | null>(null)
const pic = ref<string>('')

const isDialogVisible = ref(false)
const stage = ref(1)
const preview = ref('')
const isPreloader = ref(false)

const cancel = () => {
  stage.value = 1
}

const close = () => {
  isDialogVisible.value = false
}

const selectFile = (e: Event) => {
  stage.value = 1

  const { files } = e.target as HTMLInputElement
  if (!files || !files.length)
    return

  const file = files[0]
  const reader = new FileReader()

  reader.readAsDataURL(file)
  reader.onload = () => {
    pic.value = String(reader.result)

    isDialogVisible.value = true

    if (!uploadInput.value)
      return
    uploadInput.value.value = ''
  }
}

const finishFile = ref()
const newAvatar = ref(null)

const sendAvatar = async () => {
  isPreloader.value = true

  const { requestStatus, data } = <RequestResult> await sendPostFormData('general/user/profile/upload-avatar', {
    file: finishFile.value,
  })

  if (requestStatus) {
    newAvatar.value = data.avatar

    const userData = getUserData()

    const el = document.querySelector('.popup-avatar img')
    el.src = `${CDN_URL}${data.avatar}`

    userData.avatar = data.avatar
    updateUserData(userData)
    close()
  }
  isPreloader.value = false
}

const getCropResult = async () => {
  if (!cropper)
    return

  const base64 = cropper.getDataURL()
  const blob: Blob | null = await cropper.getBlob()
  if (!blob)
    return

  finishFile.value = <File> await cropper.getFile({
    fileName: 'uploadFileAvatar',
  })

  preview.value = base64

  stage.value = 2
}
</script>

<template>
  <div>
    <div class="d-inline-block position-relative">
      <VAvatar
        rounded
        :size="120"
        class="border"
      >
        <VImg
          v-if="props.avatar"
          cover
          :src="`${CDN_URL}${newAvatar ? newAvatar : props.avatar}`"
        />
        <VIcon
          icon="tabler-user"
          size="42"
        />
      </VAvatar>
      <VBtn
        class="change-avatar"
        color="primary"
        icon="tabler-camera-up"
        @click="fileInput.click()"
      />
      <VFileInput
        ref="fileInput"
        accept="image/jpg, image/jpeg, image/png, image/gif, image/svg"
        label="Выберите файл"
        class="d-none"
        @change="selectFile"
      />
    </div>
    <VDialog
      v-model="isDialogVisible"
      width="700"
      persistent
    >
      <DialogCloseBtn @click="close" />

      <!-- Dialog Content -->
      <VCard :title="stage === 1 ? 'Обрезать изображение' : 'Предварительный просмотр'">
        <VCardText>
          <div v-if="stage === 1">
            <div class="mb-2 text-right">
              <VBtn
                variant="outlined"
                color="success"
                @click="getCropResult"
              >
                Обрезать
              </VBtn>
            </div>
            <VuePictureCropper
              :box-style="{
                width: '100%',
                height: '100%',
                backgroundColor: '#f8f8f8',
                margin: 'auto',
              }"
              :img="pic"
              :options="{
                viewMode: 0,
                dragMode: 'crop',
                aspectRatio: 16 / 16,
              }"
            />
          </div>
          <div v-else>
            <div class="mt-4 d-flex gap-8 align-end justify-center">
              <VAvatar
                rounded
                :size="120"
                class="border"
              >
                <VImg
                  cover
                  :src="preview"
                />
                <VIcon
                  icon="tabler-user"
                  size="42"
                />
              </VAvatar>
              <VAvatar
                :size="80"
                class="border mr-4"
              >
                <VImg
                  cover
                  :src="preview"
                />
                <VIcon
                  icon="tabler-user"
                  size="42"
                />
              </VAvatar>
            </div>
            <div class="d-flex gap-4 mt-10 justify-center">
              <VBtn
                variant="tonal"
                color="secondary"
                @click="cancel"
              >
                Назад
              </VBtn>
              <SubmitBtn
                :preloader="isPreloader"
                @click="sendAvatar"
              />
            </div>
          </div>
        </VCardText>
      </VCard>
    </VDialog>
  </div>
</template>

<style lang="scss" scoped>
.change-avatar {
  position: absolute;
  bottom: -10px;
  right: -10px;
}
</style>
