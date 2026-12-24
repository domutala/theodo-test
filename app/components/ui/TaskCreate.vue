<script setup lang="ts">
import * as z from 'zod';
import type { FormSubmitEvent } from '@nuxt/ui';

import { useModelStore } from '~/store/models';
import { useProjectStore } from '~/store/projects';
import { canTransition } from '~~/shared/utils/task-state';
import type { Task } from '~~/shared/types/task.js';

const props = defineProps<{
  projectId: string;
  initialState?: string;
}>();

const emit = defineEmits<{
  save: [task: Task];
  create: [task: Task];
  update: [task: Task];
  cancel: [];
}>();

const id = defineModel<string>('id');

const toast = useToast();

const projectStore = useProjectStore();
const modelStore = useModelStore();

const { projects, tasks } = storeToRefs(projectStore);
const { models } = storeToRefs(modelStore);

const ready = ref(false);

const project = computed(() => {
  return projects.value[props.projectId];
});

const model = computed(() => {
  if (!project.value) return;

  return models.value[project.value.model];
});

const task = computed(() => {
  return tasks.value.find(
    (task) => task.id === id.value && task.project === props.projectId
  );
});

const isEditing = computed(() => !!id.value);

const schema = z.object({
  title: z
    .string()
    .trim()
    .min(2, 'Le titre doit contenir au moins 2 caractères.')
    .max(250, 'Le titre ne peut pas dépasser 250 caractères.'),

  description: z.string().optional(),

  state: z.string().optional()
});

type Schema = z.output<typeof schema>;

const form = reactive<Schema>({
  title: '',
  description: '',
  state: undefined
});

const stateItems = computed(() => {
  const currentModel = model.value;

  if (!currentModel) return [];

  const currentState = currentModel.states.find(
    (state) => state.id === task.value?.state
  )?.id;

  return currentModel.states.map((state) => ({
    label: state.title ?? $t('task.labels.unnamed'),
    value: state.id,
    icon: state.icon,
    disabled: !canTransition(currentModel, currentState, state.id)
  }));
});

function getInitialState(): string | undefined {
  const currentModel = model.value;

  if (!currentModel) return;

  const stateId = props.initialState ?? currentModel.startState;

  if (stateId && canTransition(currentModel, undefined, stateId)) {
    return stateId;
  }

  return currentModel.states.find(
    (state) => state.id === currentModel.startState
  )?.id;
}

function resetForm(): void {
  Object.assign(form, {
    title: task.value?.title ?? '',
    description: task.value?.description ?? '',
    state: task.value ? task.value.state : getInitialState()
  });
}

async function onSubmit(event: FormSubmitEvent<Schema>): Promise<void> {
  const editing = isEditing.value;

  try {
    if (!project.value) {
      throw new Error('Projet introuvable.');
    }

    if (editing && !task.value) {
      throw new Error('Tâche introuvable.');
    }

    const currentState = task.value?.state;
    const targetState = event.data.state;

    if (currentState !== targetState) {
      const currentModel = model.value;

      const sourceState = currentModel?.states.find(
        (state) => state.id === currentState
      )?.id;

      if (
        !currentModel ||
        !canTransition(currentModel, sourceState, targetState)
      ) {
        throw new Error('Cette transition est interdite.');
      }
    }

    const value: Task = {
      id: task.value?.id ?? crypto.randomUUID(),
      project: props.projectId,
      title: event.data.title,

      ...(event.data.description
        ? { description: event.data.description }
        : {}),

      ...(targetState ? { state: targetState } : {})
    };

    await projectStore.saveTask(value);

    id.value = value.id;

    toast.add({
      title: 'Succès',
      description: editing
        ? 'La tâche a été modifiée.'
        : 'La tâche a été créée.',
      color: 'success'
    });

    if (editing) {
      emit('update', value);
    } else {
      emit('create', value);
    }

    emit('save', value);
  } catch (error) {
    toast.add({
      title: 'Erreur',
      description:
        error instanceof Error ? error.message : 'Une erreur est survenue.',
      color: 'error'
    });
  }
}

onMounted(() => {
  ready.value = true;
});

watch([ready, id, () => props.projectId, () => props.initialState], () => {
  if (ready.value) resetForm();
});
</script>

<template>
  <UContainer class="py-5">
    <UForm
      v-if="ready"
      :schema="schema"
      :state="form"
      class="space-y-5"
      @submit="onSubmit"
    >
      <UFormField
        label="Titre"
        name="title"
        required
      >
        <UInput
          v-model="form.title"
          placeholder="Titre de la tâche"
          class="w-full"
        />
      </UFormField>

      <UFormField
        label="État"
        name="state"
      >
        <USelect
          v-model="form.state"
          :items="stateItems"
          :disabled="!model"
          placeholder="Sélectionner un état"
          class="w-full"
        />
      </UFormField>

      <UFormField
        label="Description"
        name="description"
      >
        <div class="h-55 overflow-auto rounded-md border border-default">
          <Editor v-model="form.description" />
        </div>
      </UFormField>

      <USeparator />

      <div class="flex justify-end gap-2">
        <UButton
          type="button"
          label="Annuler"
          color="neutral"
          variant="outline"
          @click="emit('cancel')"
        />

        <UButton
          type="submit"
          :disabled="!project || (isEditing && !task)"
          :icon="isEditing ? 'i-lucide-save' : 'i-lucide-plus'"
          :label="isEditing ? 'Enregistrer' : 'Créer la tâche'"
        />
      </div>
    </UForm>
  </UContainer>
</template>
