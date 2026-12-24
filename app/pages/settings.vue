<script setup lang="ts">
import { useSettingsStore } from '~/store/settings';

const settingsStore = useSettingsStore();
const { isSyncEnabled } = storeToRefs(settingsStore);
const colorMode = useColorMode();
const { locale, locales, setLocale } = useI18n();

const localeOptions = computed(() =>
  locales.value.map((availableLocale) => ({
    label: availableLocale.name,
    value: availableLocale.code
  }))
);

const themeOptions = computed(() => [
  { label: $t('settings.theme.light'), value: 'light' },
  { label: $t('settings.theme.dark'), value: 'dark' },
  { label: $t('settings.theme.system'), value: 'system' }
]);

function changeLocale(value: string): void {
  if (locale.value !== value) {
    void setLocale(value as 'en' | 'fr');
  }
}

function changeTheme(value: string): void {
  colorMode.preference = value;
}
</script>

<template>
  <UDashboardPanel>
    <UContainer class="my-10 max-w-3xl space-y-8">
      <section class="space-y-2">
        <h1 class="text-3xl font-semibold tracking-tight text-highlighted">
          {{ $t('settings.title') }}
        </h1>

        <p class="leading-7 text-muted">
          {{ $t('settings.description') }}
        </p>
      </section>

      <UCard>
        <div class="flex items-start justify-between gap-6">
          <div class="space-y-2">
            <h2 class="font-semibold text-highlighted">
              {{ $t('settings.synchronization.title') }}
            </h2>

            <p class="text-sm leading-6 text-muted">
              {{ $t('settings.synchronization.description') }}
            </p>

            <p class="text-sm font-medium text-highlighted">
              {{
                isSyncEnabled
                  ? $t('settings.synchronization.enabled')
                  : $t('settings.synchronization.disabled')
              }}
            </p>
          </div>

          <USwitch
            v-model="isSyncEnabled"
            :aria-label="$t('settings.synchronization.title')"
          />
        </div>
      </UCard>

      <UCard>
        <div class="flex items-start justify-between gap-6">
          <div class="space-y-2">
            <h2 class="font-semibold text-highlighted">
              {{ $t('settings.language.title') }}
            </h2>

            <p class="text-sm leading-6 text-muted">
              {{ $t('settings.language.description') }}
            </p>
          </div>

          <USelect
            :model-value="locale"
            :items="localeOptions"
            class="w-36"
            :aria-label="$t('settings.language.title')"
            @update:model-value="changeLocale"
          />
        </div>
      </UCard>

      <UCard>
        <div class="flex items-start justify-between gap-6">
          <div class="space-y-2">
            <h2 class="font-semibold text-highlighted">
              {{ $t('settings.theme.title') }}
            </h2>

            <p class="text-sm leading-6 text-muted">
              {{ $t('settings.theme.description') }}
            </p>
          </div>

          <USelect
            :model-value="colorMode.preference"
            :items="themeOptions"
            class="w-36"
            :aria-label="$t('settings.theme.title')"
            @update:model-value="changeTheme"
          />
        </div>
      </UCard>
    </UContainer>
  </UDashboardPanel>
</template>
