<script setup lang="ts">
const searchOpen = useState('search-open', () => false);
const isProjectCreateOpen = ref(false);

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
