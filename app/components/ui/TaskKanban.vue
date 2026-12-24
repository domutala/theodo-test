<script setup lang="ts">
import Draggable from 'vuedraggable';

import type { Task, TaskState, TaskStateModel } from '~~/shared/types/task';
import { canTransition } from '~~/shared/utils/task-state';
import { useProjectStore } from '~/store/projects';

type KanbanColumn = {
  state?: TaskState;
  tasks: Task[];
};

type DraggableMoveEvent = {
  to: HTMLElement;
  from: HTMLElement;
  draggedContext: {
    element: Task;
    index: number;
    futureIndex: number;
  };
};

type DraggableChangeEvent = {
  added?: {
    element: Task;
    newIndex: number;
  };
  removed?: {
    element: Task;
    oldIndex: number;
  };
  moved?: {
    element: Task;
    oldIndex: number;
    newIndex: number;
  };
};

const props = defineProps<{
  stateModel: TaskStateModel;
  disabled?: boolean;
}>();

const projectStore = useProjectStore();

const tasks = defineModel<Task[]>({
  required: true
});

const emit = defineEmits<{
  select: [task: Task];
  add: [state?: TaskState];
  move: [
    payload: {
      task: Task;
      from?: string;
      to?: string;
      index: number;
    }
  ];
}>();

defineSlots<{
  task(props: { task: Task; state?: TaskState; index: number }): unknown;
  header(props: { column: KanbanColumn }): unknown;
}>();

const group = useId();

const stateIds = computed(() => {
  return new Set(props.stateModel.states.map((state) => state.id));
});

function getColumnId(task: Task): string | undefined {
  if (task.state && stateIds.value.has(task.state)) {
    return task.state;
  }

  return undefined;
}

function onTaskMove(event: DraggableMoveEvent): boolean {
  const task = event.draggedContext.element;

  const targetState = event.to.dataset.stateId;

  if (targetState === undefined) {
    return false;
  }

  return canTransition(
    props.stateModel,
    getColumnId(task),
    targetState || undefined
  );
}

const columns = computed<KanbanColumn[]>(() => {
  const groups = new Map<string | undefined, KanbanColumn>();

  groups.set(undefined, {
    tasks: []
  });

  for (const state of props.stateModel.states) {
    groups.set(state.id, {
      state,
      tasks: []
    });
  }

  for (const task of tasks.value) {
    groups.get(getColumnId(task))?.tasks.push(task);
  }

  return [...groups.values()];
});

function onTaskChange(column: KanbanColumn, event: DraggableChangeEvent) {
  const change = event.added ?? event.moved;

  if (!change) return;

  const { element, newIndex } = change;

  const currentTask = tasks.value.find((task) => task.id === element.id);

  if (!currentTask) return;

  const previousState = currentTask.state;
  const updatedTask: Task = { ...currentTask };

  if (event.added) {
    if (column.state) {
      updatedTask.state = column.state.id;
    } else {
      delete updatedTask.state;
    }
  }

  const remainingTasks = tasks.value.filter(
    (task) => task.id !== updatedTask.id
  );

  const targetTasks = remainingTasks.filter(
    (task) => getColumnId(task) === column.state?.id
  );

  const nextTask = targetTasks[newIndex];
  const previousTask = targetTasks[newIndex - 1];

  let insertIndex = remainingTasks.length;

  if (nextTask) {
    insertIndex = remainingTasks.findIndex((task) => task.id === nextTask.id);
  } else if (previousTask) {
    insertIndex =
      remainingTasks.findIndex((task) => task.id === previousTask.id) + 1;
  }

  remainingTasks.splice(insertIndex, 0, updatedTask);

  projectStore.setTasks(currentTask.project, remainingTasks);
  void projectStore.saveTask(updatedTask);

  emit('move', {
    task: updatedTask,
    from: previousState,
    to: updatedTask.state,
    index: newIndex
  });
}
</script>

<template>
  <div class="h-full w-full min-w-0 overflow-x-auto">
    <div class="flex h-full w-max items-start gap-3 p-3">
      <section
        v-for="column in columns"
        :key="column.state?.id ?? 'unassigned'"
        class="flex w-88 max-h-full shrink-0 flex-col rounded-lg border-default bg-elevated/50"
      >
        <header class="flex items-center gap-2 p-3">
          <slot
            name="header"
            :column="column"
          >
            <UIcon
              v-if="column.state?.icon"
              :name="column.state.icon"
              :style="{ color: column.state.color }"
              class="size-5"
            />

            <span
              v-else
              :style="{
                backgroundColor: column.state?.color
              }"
              class="size-3 rounded-full bg-muted"
            />

            <span class="text-sm font-semibold">
              {{ column.state?.title ?? $t('state.label.unnamed') }}
            </span>

            <UBadge
              color="neutral"
              variant="soft"
            >
              {{ column.tasks.length }}
            </UBadge>

            <div class="flex-1" />
          </slot>
        </header>

        <div class="min-h-0 flex-1 overflow-y-auto">
          <Draggable
            :list="column.tasks"
            :group="group"
            :disabled="disabled"
            :animation="200"
            :data-state-id="column.state?.id ?? ''"
            :move="onTaskMove"
            item-key="id"
            direction="vertical"
            handle=".task-drag-handle"
            ghost-class="task-ghost"
            chosen-class="task-chosen"
            class="flex min-h-24 flex-col gap-2 px-2 pb-2"
            @change="onTaskChange(column, $event)"
          >
            <template #item="{ element, index }">
              <article
                class="group cursor-pointer rounded-md border border-default bg-default p-3 transition-colors hover:border-primary/50"
                @click="emit('select', element)"
              >
                <div class="flex items-start gap-2">
                  <div
                    v-if="!disabled"
                    class="task-drag-handle cursor-grab active:cursor-grabbing"
                    @click.stop
                  >
                    <UIcon
                      name="i-lucide-grip-vertical"
                      class="size-4 text-muted"
                    />
                  </div>

                  <div class="min-w-0 flex-1">
                    <slot
                      name="task"
                      :task="element"
                      :state="column.state"
                      :index="index"
                    >
                      <h3 class="text-sm font-medium">
                        {{ element.title }}
                      </h3>

                      <p
                        v-if="element.description"
                        class="mt-1 line-clamp-2 text-xs text-muted"
                      >
                        {{ element.description }}
                      </p>
                    </slot>
                  </div>
                </div>
              </article>
            </template>
          </Draggable>

          <div
            v-if="!column.tasks.length"
            class="pointer-events-none px-3 pb-3 text-center text-xs text-muted"
          >
            {{ $t('task.labels.empty') }}
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.task-ghost {
  opacity: 0.3;
  border-style: dashed;
}

.task-chosen {
  cursor: grabbing;
}
</style>
