<script lang="ts" setup>
import type { RequestResult } from '@/plugins/request'
import senderRequest from '@/plugins/request'
import formatUtils from '@/plugins/format.utils'
import congoImg from '@/assets/images/illustrations/congo-illustration.png'

const {
  sendGet,
} = senderRequest()

const { formatNumber } = formatUtils()

const preloader = ref(true)
const partnerBalance = ref(null)
const userData = JSON.parse(localStorage.getItem('userData') || 'null')

const fetch = async () => {
  preloader.value = true

  const res = <RequestResult> await sendGet('partner/get-balance', {})
  if (res.requestStatus) {
    const { balance } = res.data

    partnerBalance.value = balance
  }
  preloader.value = false
}

// fetch()
</script>

<template>
  <VCard>
    <VRow no-gutters>
      <VCol
        cols="12"
      >
        <VCardText>
          <h6 class="text-lg text-no-wrap font-weight-semibold">
            Пополнения баланса (<span class="text-link">смотреть все</span>)
          </h6>
          <div>
            <div class="d-flex align-center mt-4">
              <VAvatar
                size="36"
                color="success"
                variant="tonal"
              >
                <VImg src="https://storage.yandexcloud.net/cdn.demetra.work/avatars/default/6.svg" />
              </VAvatar>
              <div class="ml-3 d-flex justify-space-between w-100 align-center">
                <div class="text-sm">
                  <div class="font-weight-semibold">
                    Шым все для всех
                  </div>
                  <div class="text-secondary">
                    Аманат - 27/01/2023 15:01
                  </div>
                </div>
                <div class="font-weight-semibold">
                  50 000 ₸
                </div>
              </div>
            </div>
            <VDivider class="mt-3 mb-3" />
            <div class="d-flex align-center mt-4">
              <VAvatar
                size="36"
                color="success"
                variant="tonal"
              >
                <VImg src="https://storage.yandexcloud.net/cdn.demetra.work/avatars/default/6.svg" />
              </VAvatar>
              <div class="ml-3 d-flex justify-space-between w-100 align-center">
                <div class="text-sm">
                  <div class="font-weight-semibold">
                    Шым все для всех
                  </div>
                  <div class="text-secondary">
                    Аманат - 27/01/2023 15:01
                  </div>
                </div>
                <div class="font-weight-semibold">
                  50 000 ₸
                </div>
              </div>
            </div>
          </div>
        </VCardText>
      </VCol>
    </VRow>
  </VCard>
</template>
