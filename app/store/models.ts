import cloneDeep from 'lodash/cloneDeep.js';

export const useModelStore = defineStore(
  'models',
  () => {
    const models = ref<Record<string, TaskStateModel>>({});
    const { $csrfFetch } = useNuxtApp();

    function setModel(value: TaskStateModel) {
      models.value = { ...models.value, [value.id]: cloneDeep(value) };
    }

    async function saveModel(value: TaskStateModel): Promise<void> {
      setModel(value);
      await $csrfFetch('/api/models', { method: 'POST', body: value });
    }

    async function loadModels(): Promise<void> {
      const remoteModels = await $fetch<TaskStateModel[]>('/api/models');
      models.value = Object.fromEntries(
        remoteModels.map((model) => [model.id, cloneDeep(model)])
      );
    }

    return { models, setModel, saveModel, loadModels };
  },

  { persist: false }
);
