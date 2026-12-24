export const useSettingsStore = defineStore(
  'settings',
  () => {
    const isSyncEnabled = ref(true);

    function setSyncEnabled(value: boolean): void {
      isSyncEnabled.value = value;
    }

    return { isSyncEnabled, setSyncEnabled };
  },

  { persist: true }
);
