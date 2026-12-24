<script setup lang="ts">
import * as z from 'zod';
import type { FormSubmitEvent } from '@nuxt/ui';

import { useModelStore } from '~/store/models';
import { useProjectStore } from '~/store/projects';
import type { Project } from '~~/shared/types/project.js';

const emit = defineEmits<{
  (e: 'create', project: Project): void;
  (e: 'cancel'): void;
}>();

const toast = useToast();

const id = defineModel('id', { type: String });

const modelStore = useModelStore();
const { models } = storeToRefs(modelStore);

const projectStore = useProjectStore();
const { projects } = storeToRefs(projectStore);

const modelItems = computed(() => {
  return Object.values(models.value).map((model) => ({
    value: model.id,
    label: model.name ?? $t('model.labels.unnamed')
  }));
});

const schema = z.object({
  name: z
    .string($t('project.create.form.name.errors.required'))
    .min(2, $t('project.create.form.name.errors.minLength'))
    .max(250, $t('project.create.form.name.errors.maxLength')),

  description: z
    .string($t('project.create.form.description.errors.description'))
    .optional(),

  model: z.enum(
    modelItems.value.map((i) => i.value),
    $t('project.create.form.model.errors.required')
  )
});

type Schema = z.output<typeof schema>;

const state = reactive<Partial<Schema>>({});

async function onSubmit(event: FormSubmitEvent<Schema>) {
  try {
    const project = await projectStore.saveProject({
      ...event.data,
      ...(id.value ? { id: id.value } : {})
    });

    toast.add({
      description: id.value
        ? $t('project.create.success.update')
        : $t('project.create.success.new'),
      color: 'success'
    });

    id.value = project.id;
    emit('create', project);
  } catch (error) {
    console.log(error);
  }
}

onMounted(() => {
  if (!id.value) return;

  const project = projects.value[id.value];
  if (project) {
    state.name = project.name;
    state.model = project.model;
    state.description = project.description;
  }
});
</script>

<template>
  <UContainer class="py-5">
    <UForm
      :schema="schema"
      :state="state"
      class="space-y-4"
      @submit="onSubmit"
    >
      <UFormField
        :label="$t('project.create.form.name.label')"
        name="name"
      >
        <UInput
          v-model="state.name"
          class="w-full"
        />
      </UFormField>

      <UFormField
        :label="$t('project.create.form.model.label')"
        name="model"
      >
        <USelect
          v-model="state.model"
          :items="modelItems"
          :placeholder="$t('project.create.form.model.placeholder')"
          class="w-full"
        />
      </UFormField>

      <UFormField
        :label="$t('project.create.form.description.label')"
        name="description"
      >
        <div class="h-55 border border-default overflow-auto rounded-md">
          <Editor />
        </div>
      </UFormField>

      <UButton type="submit">
        {{
          id
            ? $t('project.create.submit.update')
            : $t('project.create.submit.new')
        }}
      </UButton>
    </UForm>
  </UContainer>
</template>
