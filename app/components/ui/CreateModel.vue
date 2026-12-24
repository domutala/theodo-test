<script setup lang="ts">
import * as z from 'zod';
import type { FormSubmitEvent } from '@nuxt/ui';
import type {
  ConnectEndEvent,
  Connection,
  DefaultEdgeOptions,
  Edge,
  InternalNode,
  IsValidConnection,
  Node
} from '@xyflow/vue';

import {
  Background,
  Controls,
  VueFlow,
  MiniMap,
  setupVueFlow
} from '@xyflow/vue';
import cloneDeep from 'lodash/cloneDeep';
import { useModelStore } from '~/store/models';
import type { StateLogicDirection, TaskState } from '~~/shared/types/task.js';

type StateEdgeData = {
  direction: StateLogicDirection;
};

const toast = useToast();

const store = useModelStore();
const { addNodes, getEdges, addEdges, screenToFlowPosition } = setupVueFlow();

const defaultEdgeOptions: DefaultEdgeOptions = {
  type: 'state',
  animated: false,
  selectable: true,
  deletable: true,
  data: {
    direction: 'forward'
  }
};

const nodes = shallowRef<Node<TaskState>[]>([]);

const edges = shallowRef<Edge<StateEdgeData>[]>([]);

const startState = ref<string>();
const modelName = ref<string>();
const id = defineModel<string>('id', { type: String });
const isRenameOpen = ref(false);

const renameSchema = computed(() =>
  z.object({
    name: z
      .string()
      .trim()
      .min(1, $t('state.rename.form.title.errors.required'))
      .max(100, $t('state.rename.form.title.errors.maxLength', { max: 100 }))
  })
);

type RenameSchema = z.output<typeof renameSchema.value>;

const renameForm = reactive<RenameSchema>({ name: modelName.value ?? '' });

const disableSubmitRename = computed(() => {
  return !renameForm.name.trim() || renameForm.name.trim() === modelName.value;
});

function onRename(event: FormSubmitEvent<RenameSchema>): void {
  modelName.value = event.data.name;
  isRenameOpen.value = false;
}

const isValidConnection: IsValidConnection = (connection) => {
  const { source, target } = connection;

  if (source === target) return false;

  return !getEdges.value.some(
    (edge) =>
      (edge.source === source && edge.target === target) ||
      (edge.source === target && edge.target === source)
  );
};

function createEdge(
  connection: Connection,
  data?: Record<string, unknown>
): void {
  if (!isValidConnection(connection)) {
    return;
  }

  addEdges([
    {
      ...connection,
      id: crypto.randomUUID(),
      data
    }
  ]);
}

function createNode(position: { x: number; y: number }): string {
  const id = crypto.randomUUID();

  addNodes([
    {
      id,
      position,
      origin: [0.5, 0.5],
      type: 'state',
      data: {
        id,
        title: 'New state'
      } satisfies TaskState
    }
  ]);

  return id;
}

function onPaneClick(event: MouseEvent): void {
  if (event.detail !== 2) {
    return;
  }

  createNode(
    screenToFlowPosition({
      x: event.clientX,
      y: event.clientY
    })
  );
}

function onConnect(connection: Connection): void {
  createEdge(connection);
}

function nodeColor(node: InternalNode): string {
  switch (node.type) {
    case 'input':
      return '#6ede87';
    case 'output':
      return '#6865A5';
    default:
      return '#ff0072';
  }
}

function onConnectEnd({ event, connectionState }: ConnectEndEvent): void {
  if (
    connectionState.isValid ||
    connectionState.toNode ||
    !connectionState.fromHandle ||
    !connectionState.fromNode
  ) {
    return;
  }

  const fromNodeType = connectionState.fromHandle.type;
  const fromNodeId = connectionState.fromNode.id;
  const newId = crypto.randomUUID();

  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-expect-error
  const { clientX, clientY } =
    'changedTouches' in event ? event.changedTouches[0] : event;

  addNodes([
    {
      id: newId,
      data: { label: `Node ${newId}` },
      position: screenToFlowPosition({
        x: clientX,
        y: clientY
      }),
      origin: [0.5, 0],
      type: 'state'
    }
  ]);

  createEdge(
    {
      source: fromNodeType === 'source' ? fromNodeId : newId,
      target: fromNodeType === 'source' ? newId : fromNodeId,
      sourceHandle:
        fromNodeType === 'source'
          ? (connectionState.fromHandle.id ?? null)
          : null,
      targetHandle:
        fromNodeType === 'target'
          ? (connectionState.fromHandle.id ?? null)
          : null
    },
    { direction: 'bidirectional' }
  );
}

async function save(): Promise<TaskStateModel> {
  const model = {
    id: id.value ?? crypto.randomUUID(),
    name: modelName.value,
    states: nodes.value.map((node) => ({ ...node.data, id: node.id })),
    startState: startState.value,

    logic: edges.value.map((edge) => ({
      from: edge.source,
      to: edge.target,
      direction: edge.data?.direction ?? 'bidirectional'
    })),

    edges: edges.value,
    nodes: nodes.value
  };

  await store.saveModel(model);

  toast.add({
    description: id.value
      ? $t('model.create.success.update')
      : $t('model.create.success.new'),
    color: 'success'
  });

  id.value = model.id;
  modelName.value = model.name;
  startState.value = model.startState;

  return model;
}

onMounted(() => {
  if (id.value) {
    const model = cloneDeep(store.models[id.value]);
    if (model) {
      id.value = model.id;
      modelName.value = model.name;
      startState.value = model.startState;
      renameForm.name = model.name ?? '';

      edges.value = model.edges as Edge<StateEdgeData>[];
      nodes.value = model.nodes as Node<TaskState>[];
    } else {
      const id = crypto.randomUUID();
      nodes.value = [
        {
          id,
          position: { x: 0, y: 0 },
          data: { title: '', id: id },
          type: 'state'
        }
      ];
    }
  }
});
</script>

<template>
  <div class="w-full h-full relative">
    <VueFlow
      v-model:nodes="nodes"
      v-model:edges="edges"
      fit-view
      :default-edge-options
      :is-valid-connection
      @connect="onConnect"
      @connect-end="onConnectEnd"
      @pane-click="onPaneClick"
    >
      <Background />
      <Controls />
      <MiniMap
        :node-color="nodeColor"
        zoomable
        pannable
      />

      <template #node-state="nodePprops">
        <AppFlowNodeState v-bind="nodePprops" />
      </template>

      <template #edge-state="edgeProps">
        <AppFlowEdgeState v-bind="edgeProps" />
      </template>
    </VueFlow>

    <div class="absolute top-0 0 w-full flex items-center gap-2 py-3 px-5">
      {{ modelName ?? $t('model.labels.unnamed') }}

      <UModal
        v-model:open="isRenameOpen"
        :ui="{
          content: 'sm:max-w-md'
        }"
      >
        <UButton
          color="neutral"
          variant="ghost"
          icon="i-lucide-pencil"
          class="rounded-4xl"
          :ui="{ leadingIcon: 'size-4' }"
        />

        <template #content>
          <UForm
            :schema="renameSchema"
            :state="renameForm"
            class="space-y-4 nodrag p-5"
            @submit="onRename"
          >
            <UFormField
              :label="$t('model.rename.form.name.label')"
              name="name"
              required
            >
              <UInput
                v-model="renameForm.name"
                :placeholder="$t('model.rename.form.name.placeholder')"
                class="w-full"
                autofocus
              />
            </UFormField>

            <div class="flex justify-end gap-2 pt-2">
              <UButton
                type="button"
                color="neutral"
                variant="outline"
                :label="$t('model.rename.submit.cancel')"
                @click="isRenameOpen = false"
              />

              <UButton
                type="submit"
                :label="$t('model.rename.submit.save')"
                :disabled="disableSubmitRename"
              />
            </div>
          </UForm>
        </template>
      </UModal>

      <div class="mx-auto" />

      <UColorModeButton />

      <UModal
        :content="{}"
        :ui="{ content: 'max-w-7xl ' }"
      >
        <UButton icon="i-lucide-kanban">
          {{ $t('state.label.updateOrder') }}
        </UButton>

        <template #content="{ close }">
          <AppStatePosition
            v-model="nodes"
            @end="close"
          />
        </template>
      </UModal>

      <UButton @click="save">
        {{ $t('state.label.save') }}
      </UButton>
    </div>
  </div>
</template>
