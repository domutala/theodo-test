import cloneDeep from 'lodash/cloneDeep.js';

import { useSettingsStore } from '~/store/settings';

export const useModelStore = defineStore(
  'models',
  () => {
    const models = ref<Record<string, TaskStateModel>>({});
    const { $csrfFetch } = useNuxtApp();
    const settingsStore = useSettingsStore();

    function setModel(value: TaskStateModel) {
      models.value = { ...models.value, [value.id]: cloneDeep(value) };
    }

    async function saveModel(value: TaskStateModel): Promise<void> {
      setModel(value);

      if (!settingsStore.isSyncEnabled) return;

      await $csrfFetch('/api/models', { method: 'POST', body: value });
    }

    async function loadModels(): Promise<void> {
      if (!settingsStore.isSyncEnabled) return;

      const remoteModels = await $fetch<TaskStateModel[]>('/api/models');
      models.value = Object.fromEntries(
        remoteModels.map((model) => [model.id, cloneDeep(model)])
      );
    }

    return { models, setModel, saveModel, loadModels };
  },

  { persist: true }
);
