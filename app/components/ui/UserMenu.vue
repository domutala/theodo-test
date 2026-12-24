<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui';
import tailwindColors from 'tailwindcss/colors';

defineProps<{ isSidebarCollapsed?: boolean }>();

const localePath = useLocalePath();
const colorMode = useColorMode();
const { locale, locales, setLocale } = useI18n();

function chipStyle(chip: string) {
  const palette = tailwindColors[chip as keyof typeof tailwindColors];

  function shade(value: 400 | 500) {
    return typeof palette === 'object' ? palette[value] : '';
  }

  return {
    '--chip-light': `var(--color-${chip}-500, ${shade(500)})`,
    '--chip-dark': `var(--color-${chip}-400, ${shade(400)})`
  };
}

const user = ref({
  name: 'Mamadou DIA',
  avatar: {
    src: '/domutala.jpeg',
    alt: 'Mamadou DIA'
  }
});

const items = computed<DropdownMenuItem[][]>(() => [
  [
    {
      type: 'label',
      label: user.value.name,
      avatar: user.value.avatar
    }
  ],
  [
    {
      label: 'Profile',
      icon: 'i-iconoir-user'
    },
    {
      label: 'Settings',
      icon: 'i-iconoir-settings',
      to: localePath({ name: 'settings' })
    }
  ],
  [
    {
      label: 'Appearance',
      icon: 'i-lucide-sun-moon',
      children: [
        {
          label: 'Light',
          icon: 'i-lucide-sun',
          type: 'checkbox',
          checked: colorMode.value === 'light',
          onSelect(e: Event) {
            e.preventDefault();

            colorMode.preference = 'light';
          }
        },
        {
          label: 'Dark',
          icon: 'i-lucide-moon',
          type: 'checkbox',
          checked: colorMode.value === 'dark',
          onUpdateChecked(checked: boolean) {
            if (checked) {
              colorMode.preference = 'dark';
            }
          },
          onSelect(e: Event) {
            e.preventDefault();
          }
        }
      ]
    },
    {
      label: $t('language.label'),
      icon: 'i-iconoir-language',
      children: locales.value.map((availableLocale) => ({
        label: availableLocale.name,
        type: 'checkbox' as const,
        checked: locale.value === availableLocale.code,
        onSelect(event: Event) {
          event.preventDefault();
          if (locale.value !== availableLocale.code) {
            setLocale(availableLocale.code);
          }
        }
      }))
    }
  ],

  [
    {
      label: 'GitHub',
      icon: 'i-simple-icons-github',
      to: 'https://github.com/domutala',
      target: '_blank'
    }
  ],
  [
    {
      label: 'Log out',
      icon: 'i-iconoir-log-out'
    }
  ]
]);
</script>

<template>
  <UDropdownMenu
    :items="items"
    :content="{ align: 'center', collisionPadding: 12 }"
    :ui="{ content: 'w-(--reka-dropdown-menu-trigger-width)' }"
  >
    <UButton
      :avatar="{
        src: user.avatar.src,
        alt: user.avatar.alt,
        loading: 'lazy' as const
      }"
      :label="isSidebarCollapsed ? undefined : user?.name"
      color="neutral"
      variant="ghost"
      class="w-full"
      :block="isSidebarCollapsed"
    />

    <template #chip-leading="{ item }">
      <div class="inline-flex items-center justify-center shrink-0 size-5">
        <span
          class="rounded-full ring ring-bg bg-(--chip-light) dark:bg-(--chip-dark) size-2"
          :style="chipStyle((item as any).chip)"
        />
      </div>
    </template>
  </UDropdownMenu>
</template>
