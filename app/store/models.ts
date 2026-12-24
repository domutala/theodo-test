import cloneDeep from 'lodash/cloneDeep.js';

export const useModelStore = defineStore(
  'models',
  () => {
    const models = ref<Record<string, TaskStateModel>>({});

    function setModel(value: TaskStateModel) {
      models.value = { ...models.value, [value.id]: cloneDeep(value) };
    }

    return { models, setModel };
  },

  { persist: true }
);
