<script setup lang="ts">
import * as z from 'zod';
import type { DropdownMenuItem, FormSubmitEvent } from '@nuxt/ui';
import type { NodeProps, Node } from '@xyflow/vue';
import { Handle, useVueFlow, Position } from '@xyflow/vue';

import type { TaskState } from '~~/shared/types/task.js';

const props = defineProps<NodeProps<Node<TaskState>>>();
const isRenameOpen = ref(false);
const { updateNodeData } = useVueFlow();

const optionItems = computed<DropdownMenuItem[]>(() => [
  {
    label: $t('state.labels.rename'),
    icon: 'i-lucide-pencil',
    onSelect: openRenameModal
  },
  {
    label: $t('state.labels.color'),
    icon: 'i-lucide-palette',
    children: [
      {
        slot: 'color-picker' as const,
        onSelect: (event) => event.preventDefault()
      }
    ]
  }
]);

const renameSchema = computed(() =>
  z.object({
    title: z
      .string()
      .trim()
      .min(1, $t('state.rename.form.title.errors.required'))
      .max(100, $t('state.rename.form.title.errors.maxLength', { max: 100 }))
  })
);

const disableSubmitRename = computed(() => {
  return (
    !renameForm.title.trim() || renameForm.title.trim() === props.data.title
  );
});

type RenameSchema = z.output<typeof renameSchema.value>;

const renameForm = reactive<RenameSchema>({
  title: ''
});

function openRenameModal(): void {
  renameForm.title = props.data.title ?? '';
  isRenameOpen.value = true;
}

function onRename(event: FormSubmitEvent<RenameSchema>): void {
  updateNodeData(props.id, {
    ...props.data,
    title: event.data.title
  });

  isRenameOpen.value = false;
}
</script>

<template>
  <div class="text-updater-node bg-surface">
    <div class="flex items-center gap-1">
      <AppIconPicker
        @update:model-value="
          (icon) => {
            updateNodeData(props.id, { ...props.data, icon });
          }
        "
      >
        <UButton
          size="xs"
          class="rounded-4xl"
          color="neutral"
          variant="ghost"
          :icon="props.data.icon ?? 'i-octicon-circle-16'"
          :style="{ color: data.color }"
        />
      </AppIconPicker>

      <div>{{ data.title ?? 'Sans titre' }}</div>

      <UDropdownMenu
        :items="optionItems"
        :content="{
          align: 'end',
          side: 'bottom',
          sideOffset: 8
        }"
        :ui="{
          content: 'w-64'
        }"
      >
        <UButton
          size="xs"
          class="rounded-4xl"
          color="neutral"
          variant="ghost"
          icon="i-octicon-kebab-horizontal-16"
          :ui="{ leadingIcon: 'size-3' }"
        />

        <template #color-picker>
          <div
            class="p-2"
            @click.stop
            @keydown.stop
            @pointerdown.stop
          >
            <UColorPicker
              :default-value="data.color"
              @update:model-value="
                (color) => {
                  updateNodeData(props.id, { ...props.data, color });
                }
              "
            />
          </div>
        </template>
      </UDropdownMenu>
    </div>

    <Handle
      :id="'h-left'"
      type="source"
      :position="Position.Right"
    />
    <Handle
      :id="'h-bottom'"
      type="source"
      :position="Position.Bottom"
    />

    <Handle
      :id="'h-left'"
      type="target"
      :position="Position.Left"
    />
    <Handle
      :id="'h-top'"
      type="target"
      :position="Position.Top"
    />

    <UModal
      v-model:open="isRenameOpen"
      :title="$t('state.rename.title')"
      :description="$t('state.rename.description')"
      :ui="{
        content: 'sm:max-w-md'
      }"
    >
      <template #body>
        <UForm
          :schema="renameSchema"
          :state="renameForm"
          class="space-y-4 nodrag"
          @submit="onRename"
        >
          <UFormField
            :label="$t('state.rename.form.title.label')"
            name="title"
            required
          >
            <UInput
              v-model="renameForm.title"
              :placeholder="$t('state.rename.form.title.placeholder')"
              class="w-full"
              autofocus
            />
          </UFormField>

          <div class="flex justify-end gap-2 pt-2">
            <UButton
              type="button"
              color="neutral"
              variant="outline"
              :label="$t('state.rename.submit.cancel')"
              @click="isRenameOpen = false"
            />

            <UButton
              type="submit"
              :label="$t('state.rename.submit.save')"
              :disabled="disableSubmitRename"
            />
          </div>
        </UForm>
      </template>
    </UModal>
  </div>
</template>

<style>
.vue-flow__node-state {
  background-color: var(--color-surface);
  border-color: var(--color-primary);
  border-radius: 1.2em;

  &:not(.selected) {
    border-color: transparent;
  }
}
</style>
