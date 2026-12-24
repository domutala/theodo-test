<script setup lang="ts">
import { useModelStore } from '~/store/models';
import { useProjectStore } from '~/store/projects';

const searchOpen = useState('search-open', () => false);
const isProjectCreateOpen = ref(false);
const modelStore = useModelStore();
const projectStore = useProjectStore();

onMounted(async () => {
  await Promise.all([modelStore.loadModels(), projectStore.loadProjects()]);
});

defineShortcuts({
  meta_o: () => {
    navigateTo('/');
  },
  meta_k: {
    usingInput: true,
    handler: () => {
      searchOpen.value = !searchOpen.value;
    }
  }
});
</script>

<template>
  <UDashboardGroup>
    <AppSidebar @open-create-project="isProjectCreateOpen = true" />

    <UModal v-model:open="isProjectCreateOpen">
      <template #content>
        <AppProjectCreate @create="isProjectCreateOpen = false" />
      </template>
    </UModal>

    <slot />
  </UDashboardGroup>
</template>
