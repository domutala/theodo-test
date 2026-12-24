<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui';

import { canTransition } from '~~/shared/utils/task-state';
import { useProjectStore } from '~/store/projects';
import { useModelStore } from '~/store/models';

const projectStore = useProjectStore();
const modelStore = useModelStore();

const { tasks, projects } = storeToRefs(projectStore);
const { models } = storeToRefs(modelStore);

const route = useRoute();
const router = useRouter();

const taskId = computed<string>({
  get: () => {
    const value = route.query['open-task'];

    return typeof value === 'string' ? value : '';
  },
  set: (value) => {
    const query = { ...route.query };

    if (value) {
      query['open-task'] = value;
    } else {
      delete query['open-task'];
    }

    void router.push({ query });
  }
});

const ready = ref(false);

onMounted(() => {
  ready.value = true;
});

const isTaskModalOpen = computed({
  get: () => !!taskId.value,
  set: (value) => {
    if (!value) taskId.value = '';
  }
});

const task = computed(() => {
  return tasks.value.find((task) => task.id === taskId.value);
});

const project = computed(() => {
  if (!task.value) return;

  return projects.value[task.value.project];
});

const model = computed(() => {
  if (!project.value) return;

  return models.value[project.value.model];
});

const state = computed(() => {
  return model.value?.states.find((state) => state.id === task.value?.state);
});

const stateItems = computed<DropdownMenuItem[]>(() => {
  const currentModel = model.value;

  if (!task.value || !currentModel) return [];

  const currentStateId = state.value?.id;

  return currentModel.states.map((item) => {
    const selected = item.id === currentStateId;

    const allowed = canTransition(currentModel, currentStateId, item.id);

    return {
      label: item.title ?? $t('task.label.unnamed'),
      icon: selected
        ? 'i-lucide-check'
        : !allowed
          ? 'i-lucide-lock'
          : (item.icon ?? 'i-lucide-circle'),

      disabled: selected || !allowed,

      onSelect: () => changeState(item.id)
    };
  });
});

async function changeState(stateId: string): Promise<void> {
  const currentTask = task.value;
  const currentModel = model.value;

  if (!currentTask || !currentModel) return;

  if (!canTransition(currentModel, state.value?.id, stateId)) {
    return;
  }

  await projectStore.saveTask({
    ...currentTask,
    state: stateId
  });
}
</script>

<template>
  <UModal
    v-if="ready"
    v-model:open="isTaskModalOpen"
    title="Détails de la tâche"
    :ui="{
      content: 'sm:max-w-7xl',
      body: 'p-0 sm:p-0'
    }"
  >
    <template #header>
      <div class="flex w-full items-center gap-2">
        <UIcon
          name="i-lucide-folder"
          class="size-4 text-muted"
        />

        <span class="text-sm font-medium">
          {{ project?.name ?? 'Projet inconnu' }}
        </span>

        <UIcon
          name="i-lucide-chevron-right"
          class="size-4 text-muted"
        />

        <span class="text-sm text-muted"> Tâche </span>

        <div class="flex-1" />

        <UDropdownMenu
          :items="stateItems"
          :disabled="!model"
          :content="{
            align: 'end'
          }"
          :ui="{
            content: 'min-w-48'
          }"
        >
          <UButton
            color="neutral"
            variant="ghost"
            size="sm"
          >
            <UIcon
              v-if="state?.icon"
              :name="state.icon"
              :style="{ color: state.color }"
              class="size-4"
            />

            <span
              v-else
              class="size-2.5 rounded-full bg-muted"
              :style="{
                backgroundColor: state?.color
              }"
            />

            <span class="font-medium">
              {{ state?.title ?? $t('task.label.unnamed') }}
            </span>

            <UIcon
              name="i-lucide-chevron-down"
              class="size-3.5 text-muted"
            />
          </UButton>
        </UDropdownMenu>

        <UModal
          v-if="task"
          :title="taskId ? 'Modifier la tâche' : 'Créer une tâche'"
          :ui="{ content: 'sm:max-w-2xl' }"
        >
          <UButton
            color="neutral"
            variant="ghost"
            icon="i-lucide-pencil"
            :ui="{ leadingIcon: 'size-4' }"
          />
          <template #content="{ close }">
            <AppTaskCreate
              v-model:id="taskId"
              :project-id="task.project"
              :initial-state="task.id"
              @save="close()"
              @cancel="close()"
            />
          </template>
        </UModal>

        <UButton
          icon="i-lucide-x"
          color="neutral"
          variant="ghost"
          aria-label="Fermer"
          @click="isTaskModalOpen = false"
        />
      </div>
    </template>

    <template #body>
      <div
        v-if="task"
        class="grid min-h-100 grid-cols-1 lg:grid-cols-[1fr_320px]"
      >
        <div class="min-w-0 space-y-8 p-6 lg:p-8">
          <h1 class="text-2xl font-semibold text-highlighted">
            {{ task.title }}
          </h1>

          <section class="space-y-3">
            <h2 class="flex items-center gap-2 text-sm font-semibold">
              <UIcon
                name="i-lucide-align-left"
                class="size-4"
              />

              Description
            </h2>

            <p
              v-if="task.description"
              class="whitespace-pre-wrap wrap-break-word text-sm leading-relaxed text-toned"
            >
              {{ task.description }}
            </p>

            <p
              v-else
              class="text-sm italic text-muted"
            >
              {{ $t('task.labels.emptyDescription') }}
            </p>
          </section>
        </div>

        <aside
          class="space-y-5 border-t border-default p-6 lg:border-t-0 lg:border-l"
        >
          <h2 class="text-sm font-semibold">
            {{ $t('task.label.properties') }}
          </h2>

          <USeparator />

          <div class="space-y-2">
            <span class="text-xs font-medium text-muted"> État </span>

            <div class="flex items-center gap-2">
              <UIcon
                v-if="state?.icon"
                :name="state.icon"
                :style="{ color: state.color }"
                class="size-4"
              />

              <span
                v-else
                class="size-2.5 rounded-full bg-muted"
                :style="{ backgroundColor: state?.color }"
              />

              <span class="text-sm font-medium">
                {{
                  state?.title ?? (task.state ? 'État inconnu' : 'Sans état')
                }}
              </span>
            </div>
          </div>

          <div class="space-y-2">
            <span class="text-xs font-medium text-muted"> Projet </span>

            <div class="flex items-center gap-2">
              <UIcon
                name="i-lucide-folder"
                class="size-4 text-muted"
              />

              <span class="text-sm">
                {{ project?.name ?? 'Projet inconnu' }}
              </span>
            </div>
          </div>

          <div class="space-y-2">
            <span class="text-xs font-medium text-muted"> Workflow </span>

            <div class="flex items-center gap-2">
              <UIcon
                name="i-lucide-workflow"
                class="size-4 text-muted"
              />

              <span class="text-sm">
                {{ model?.name ?? $t('model.labels.unnamed') }}
              </span>
            </div>
          </div>

          <USeparator />

          <div class="space-y-2">
            <span class="text-xs font-medium text-muted"> Identifiant </span>

            <p class="break-all font-mono text-xs text-toned">
              {{ task.id }}
            </p>
          </div>
        </aside>
      </div>

      <div
        v-else
        class="flex min-h-80 flex-col items-center justify-center gap-3 p-6"
      >
        <UIcon
          name="i-lucide-circle-alert"
          class="size-10 text-muted"
        />

        <h2 class="font-semibold">
          {{ $t('task.error.notFound') }}
        </h2>

        <p class="text-sm text-muted">
          Cette tâche n'existe pas ou a été supprimée.
        </p>

        <UButton
          label="Fermer"
          color="neutral"
          variant="outline"
          @click="isTaskModalOpen = false"
        />
      </div>
    </template>
  </UModal>
</template>
