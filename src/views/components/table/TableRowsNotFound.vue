<script lang="ts" setup>
interface Props {
  colspan: number
  text?: string
}
const props = defineProps<Props>()
</script>

<template>
  <tfoot>
    <tr>
      <td
        :colspan="props.colspan"
        class="text-center"
      >
        <span class="text-disabled">{{ props.text ? props.text : 'Записи не найдены' }} 🕵🏻‍♀</span>️
      </td>
    </tr>
  </tfoot>
</template>
