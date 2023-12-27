<script lang="ts" setup>
interface Props {
  data: []
}

const props = defineProps<Props>()

</script>

<template>
  <div>
    <div class="mb-3 font-weight-semibold">Предпросмотр прайса</div>
    <VTable class="border-e border-s">
      <tbody>
        <tr
          v-for="(item, index) in props.data"
          :key="index"
        >
          <td
            v-for="(field, indexField) in item"
            :key="indexField"
          >
            {{ field }}
          </td>
        </tr>
      </tbody>
    </VTable>
  </div>
</template>
