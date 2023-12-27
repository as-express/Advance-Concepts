<script lang="ts" setup>
const config = ref({
  authType: '',
  login: null,
  password: null,
})
</script>

<template>
  <div>
    <VRow>
      {{ config }}
      <VCol cols="12">
        <VTabs
          v-model="config.authType"
          grow
          stacked
        >
          <VTab value="email">
            <VIcon
              icon="tabler-mail"
              class="mb-2"
            />
            <span>По почте</span>
          </VTab>

          <VTab value="sms">
            <VIcon
              icon="tabler-phone"
              class="mb-2"
            />
            <span>По SMS</span>
          </VTab>
        </VTabs>
        <VDivider />

        <VWindow
          v-model="config.authType"
          class="mt-5"
        >
          <VWindowItem
            value="email"
          >
            <VRow class="mt-1">
              <VCol
                cols="12"
                md="12"
              >
                <VTextField
                  v-model="config.login"
                  :label="$t('Эл. почта')"
                  :hint="$t('Пароль от личного кабинета продавца')"
                  persistent-hint
                />
              </VCol>
              <VCol
                cols="12"
                md="12"
              >
                <VTextField
                  v-model="config.password"
                  :label="$t('Пароль')"
                  :hint="$t('Логин от личного кабинета продавца')"
                  persistent-hint
                />
              </VCol>
            </VRow>
          </VWindowItem>
          <VWindowItem
            value="sms"
          >
            <VRow class="mt-1">
              <VCol
                cols="12"
                md="12"
              >
                <VTextField
                  v-model="config.login"
                  :label="$t('Эл. почта')"
                  :hint="$t('Пароль от личного кабинета продавца')"
                  persistent-hint
                />
              </VCol>
              <VCol
                cols="12"
                md="12"
              >
                <VTextField
                  v-model="config.password"
                  :label="$t('Пароль')"
                  :hint="$t('Логин от личного кабинета продавца')"
                  persistent-hint
                />
              </VCol>
            </VRow>
          </VWindowItem>
        </VWindow>
      </VCol>
    </VRow>
  </div>
</template>
