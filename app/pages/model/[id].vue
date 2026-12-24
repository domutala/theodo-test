<script lang="ts" setup>
import { useModelStore } from '~/store/models';

const route = useRoute();
const id = computed(() => route.params.id as string);
const ready = ref(false);

const modelStore = useModelStore();
const { models } = storeToRefs(modelStore);

const model = computed(() => models.value[id.value]!);

watch([ready, id], () => {
  if (!ready.value) return;

  if (!model.value) {
    showError(
      createError({
        statusCode: 404,
        statusMessage: $t('model.errors.notFound')
      })
    );
  }
});

onMounted(() => {
  ready.value = true;
});
</script>

<template>
  <UDashboardPanel>
    <template v-if="ready && model">
      <AppCreateModel :id="model.id" />
    </template>
  </UDashboardPanel>
</template>
