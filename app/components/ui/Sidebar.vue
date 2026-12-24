<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui';
import { useModelStore } from '~/store/models';
import { useProjectStore } from '~/store/projects';

const emit = defineEmits<{ (e: 'open-create-project', id?: string): void }>();
const localePath = useLocalePath();

const items: NavigationMenuItem[][] = [
  [
    {
      label: 'Home',
      icon: 'i-iconoir-home-simple',
      to: localePath({ name: 'index' })
    },

    {
      label: 'Settings',
      icon: 'i-iconoir-settings',
      to: localePath({ name: 'settings' })
    }
  ],
  [
    {
      label: 'GitHub repository',
      icon: 'i-simple-icons-github',
      to: 'https://github.com/domutala/theodo-test',
      target: '_blank'
    }
  ]
];

const isSidebarCollapsed = ref(false);

const projectStore = useProjectStore();
const { projects } = storeToRefs(projectStore);

const modelStore = useModelStore();
const { models } = storeToRefs(modelStore);
</script>

<template>
  <UDashboardSidebar
    v-model:collapsed="isSidebarCollapsed"
    collapsible
    resizable
    class="group/sidebar"
    :ui="{ footer: 'border-t border-default' }"
  >
    <template #header="{ collapsed }">
      <template v-if="!collapsed">
        <AppLogo class="h-5 w-auto shrink-0 text-primary" />

        <UButton
          :icon="
            collapsed ? 'i-lucide-panel-left-close' : 'i-lucide-panel-left-open'
          "
          color="neutral"
          variant="ghost"
          aria-label="Toggle sidebar"
          :aria-expanded="collapsed"
          class="ms-auto hidden lg:flex"
          @click="isSidebarCollapsed = !isSidebarCollapsed"
        />
      </template>

      <template v-else>
        <img
          src="/favicon.png"
          class="group-hover/sidebar:hidden"
        />

        <UButton
          :icon="
            collapsed ? 'i-lucide-panel-left-close' : 'i-lucide-panel-left-open'
          "
          color="neutral"
          variant="ghost"
          aria-label="Toggle sidebar"
          :aria-expanded="collapsed"
          class="ms-auto hidden group-hover/sidebar:flex"
          @click="isSidebarCollapsed = !isSidebarCollapsed"
        />
      </template>
    </template>

    <template #default="{ collapsed }">
      <UNavigationMenu
        :collapsed="collapsed"
        :items="items[0]"
        orientation="vertical"
      />

      <UNavigationMenu
        v-if="!collapsed"
        :items="[
          {
            label: $t('model.labels.name'),
            type: 'label',
            slot: 'model-label' as const
          },
          ...Object.values(models).map((model) => ({
            label: model.name ?? $t('model.labels.unnamed'),
            icon: 'i-lucide-workflow',
            to: $localePath({ name: 'model-id', params: { id: model.id } })
          }))
        ]"
        :ui="{
          link: 'overflow-hidden has-data-[state=open]:before:bg-elevated/50'
        }"
        orientation="vertical"
      >
        <template #model-label-trailing>
          <UTooltip
            :text="$t('model.labels.new')"
            :content="{ side: 'right' }"
          >
            <UButton
              icon="i-lucide-plus"
              size="sm"
              variant="ghost"
              color="neutral"
              :to="$localePath({ name: 'model-new' })"
            />
          </UTooltip>
        </template>
      </UNavigationMenu>

      <UNavigationMenu
        v-if="!collapsed"
        :items="[
          {
            label: 'Porjects',
            type: 'label',
            slot: 'project-label' as const
          },
          ...Object.values(projects).map((project) => ({
            label: project.name,
            icon: 'i-lucide-folder-closed',
            to: $localePath({ name: 'project-id', params: { id: project.id } })
          }))
        ]"
        :ui="{
          link: 'overflow-hidden has-data-[state=open]:before:bg-elevated/50'
        }"
        orientation="vertical"
      >
        <template #project-label-trailing>
          <UTooltip
            :text="$t('project.labels.new')"
            :content="{ side: 'right' }"
          >
            <UButton
              icon="i-lucide-plus"
              size="sm"
              variant="ghost"
              color="neutral"
              @click="emit('open-create-project')"
            />
          </UTooltip>
        </template>
      </UNavigationMenu>

      <UNavigationMenu
        :collapsed="collapsed"
        :items="items[1]"
        orientation="vertical"
        class="mt-auto"
      />
    </template>

    <template #footer="{ collapsed }">
      <AppUserMenu :is-sidebar-collapsed="collapsed" />
    </template>
  </UDashboardSidebar>
</template>
