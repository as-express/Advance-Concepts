<script lang="ts" setup>
    import PerekatiPole from "@/assets/images/testImg/perekati_pole-removebg-preview (1).png"

   const review = {
    data: () => ({ review: '30%' }),
  }
</script>

<template>
  <div class="d-flex justify-center align-center mt-20">
    <v-card class="mx-auto" max-width="500" border flat>
      <v-list-item class="px-6" height="88">
        <template v-slot:prepend>
          <v-avatar color="surface-light" size="32">🎯</v-avatar>
        </template>
  
        <template v-slot:title> Отзывы до работы с DEMETRA </template>
  
        <template v-slot:append>
          <v-btn
            class="text-none"
            color="primary"
            text="Create goal"
            variant="text"
            slim
          ></v-btn>
        </template>
      </v-list-item>
  
      <v-divider></v-divider>
  
      <v-card-text class="text-medium-emphasis pa-6">
        <!-- <div class="text-h6 mb-6">До</div> -->
  
        <div class="d-flex align-center gap-5 mb-4" >
          <div class="text-h4 font-weight-black  ">
          0%
        </div>
        <v-img :src="PerekatiPole" class="h-48 w-48"> </v-img>
        </div>
        
        
        <v-progress-linear
          bg-color="surface-variant"
          class="mb-6"
          color="primary"
          height="10"
          model-value="2"
          rounded="pill"
        ></v-progress-linear>
  
        <div>За последние 14 дней</div>
      </v-card-text>
    </v-card>

  <v-container class="w-1/2 h-full">
    <v-card>
      <v-card-title class="text-overline">
        Отзывы c нами

        <div class="text-green-darken-3 text-h3 font-weight-bold">90%</div>

        <div class="text-h6 text-medium-emphasis font-weight-regular">
          $2,938.00 remaining
        </div>
      </v-card-title>
      <br>
      <v-card-text>
        <!-- <div
          :style="`right: calc(${review} - 32px)`"
          class="position-absolute mt-n8 text-caption text-green-darken-3"
        >
          Eligibility review
        </div> -->
        <v-progress-linear
          color="green-darken-3"
          height="22"
          model-value="90"
          rounded="lg"
        >
          <!-- <v-badge
            :style="`right: ${review}`"
            class="position-absolute"
            color="white"
            dot
            inline
          ></v-badge> -->
        </v-progress-linear>

        <div class="d-flex justify-space-between py-3">
          <!-- <span class="text-green-darken-3 font-weight-medium">
            $26,442.00 remitted
          </span>

          <span class="text-medium-emphasis"> $29,380.00 total </span> -->
        </div>
      </v-card-text>

      <!-- <v-divider></v-divider> -->

      <!-- <v-list-item
        append-icon="mdi-chevron-right"
        lines="two"
        subtitle="Details and agreement"
        link
      ></v-list-item> -->
    </v-card>
  </v-container>
</div>
  </template>