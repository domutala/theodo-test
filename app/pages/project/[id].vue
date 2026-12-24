<script lang="ts" setup>
import { useModelStore } from '~/store/models';
import { useProjectStore } from '~/store/projects';

const route = useRoute();
const router = useRouter();
const id = computed(() => route.params.id as string);
const ready = ref(false);

const taskQuery = computed<string>({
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

const projectStore = useProjectStore();
const { projects } = storeToRefs(projectStore);

const modelStore = useModelStore();
const { models } = storeToRefs(modelStore);

const project = computed(() => projects.value[id.value]!);
const model = computed(() => {
  if (!project.value) return;

  return models.value[project.value.model];
});

const tasks = computed<Task[]>({
  get: () => projectStore.getTasks(id.value),
  set: (value) => projectStore.setTasks(id.value, value)
});

watch([ready, id], () => {
  if (!ready.value) return;

  if (!project.value) {
    showError(
      createError({
        statusCode: 404,
        statusMessage: $t('project.errors.notFound')
      })
    );
  }
});

onMounted(async () => {
  await Promise.all([projectStore.loadProjects(), modelStore.loadModels()]);
  ready.value = true;
  await projectStore.loadTasks(id.value);
});

watch(id, (projectId) => {
  if (ready.value) void projectStore.loadTasks(projectId);
});

const isOpen = ref(false);
const taskId = ref<string>();
const initialState = ref<string>();

function createTask(stateId?: string): void {
  taskId.value = undefined;
  initialState.value = stateId;
  isOpen.value = true;
}
</script>

<template>
  <UDashboardPanel>
    <template v-if="ready && project">
      <UDashboardNavbar
        class="border-b-0"
        :title="project.name"
        :ui="{ title: 'text-lg' }"
      >
        <template #right>
          <UModal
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
              <AppProjectCreate
                v-model:id="project.id"
                @save="close()"
                @cancel="close()"
              />
            </template>
          </UModal>
        </template>
      </UDashboardNavbar>

      <AppTaskKanban
        v-if="model"
        v-model="tasks"
        :state-model="model"
        class="flex-1"
        @select="(t) => (taskQuery = t.id)"
      />

      <UButton
        class="absolute bottom-10 right-10 z-50"
        icon="i-lucide-plus"
        size="xl"
        @click="createTask()"
      />

      <UModal
        v-model:open="isOpen"
        :title="taskId ? 'Modifier la tâche' : 'Créer une tâche'"
        :ui="{ content: 'sm:max-w-2xl' }"
      >
        <template #content>
          <AppTaskCreate
            v-model:id="taskId"
            :project-id="project.id"
            :initial-state="initialState"
            @save="isOpen = false"
            @cancel="isOpen = false"
          />
        </template>
      </UModal>
    </template>
  </UDashboardPanel>
</template>
