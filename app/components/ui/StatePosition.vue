<script setup lang="ts">
import Draggable from 'vuedraggable';
import type { Node } from '@xyflow/vue';
import type { TaskState } from '~~/shared/types/task.js';

const emit = defineEmits<{ (e: 'end'): void }>();

const dragging = ref(false);
const list = defineModel<Node<TaskState>[]>();
</script>

<template>
  <div class="flex items-center px-5 py-3 gap-3">
    {{ $t('state.label.updateOrder') }}

    <UButton
      color="neutral"
      class="ml-auto"
      :label="$t('state.label.endUpdateOrder')"
      @click="emit('end')"
    />
  </div>

  <div class="w-full min-w-0 overflow-x-auto p-5">
    <Draggable
      v-model="list"
      item-key="id"
      handle=".drag-handle"
      ghost-class="drag-ghost"
      chosen-class="drag-chosen"
      :animation="200"
      class="flex w-max gap-2"
      @start="dragging = true"
      @end="dragging = false"
    >
      <template #item="{ element }">
        <div class="w-88 shrink-0 rounded-lg border border-default bg-surface">
          <div class="flex items-center gap-3 p-3">
            <div
              class="drag-handle flex cursor-grab items-center justify-center active:cursor-grabbing"
            >
              <UIcon
                name="i-lucide-grip-vertical"
                class="size-5 text-muted"
              />
            </div>

            <UIcon
              :name="element.data.icon ?? 'i-octicon-circle-16'"
              :style="{ color: element.data.color }"
            />

            <div class="min-w-0 flex-1">
              {{ element.data.title ?? $t('state.label.unnamed') }}
            </div>
          </div>

          <div class="m-1 h-55 rounded-2xl bg-default/50" />
        </div>
      </template>
    </Draggable>
  </div>
</template>

<style scoped>
.drag-ghost {
  opacity: 0.3;
}
</style>
