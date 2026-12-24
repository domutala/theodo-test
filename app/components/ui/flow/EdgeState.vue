<script setup lang="ts">
import {
  BaseEdge,
  EdgeLabelRenderer,
  getBezierPath,
  useVueFlow,
  type Edge,
  type EdgeProps
} from '@xyflow/vue';
import type { StateLogicDirection } from '~~/shared/types/task.js';

type EdgeData = {
  direction?: StateLogicDirection;
};

const props = defineProps<EdgeProps<Edge<EdgeData>>>();

const { deleteElements, updateEdgeData } = useVueFlow();

const directions: StateLogicDirection[] = [
  'forward',
  'backward',
  'bidirectional'
];

const directionIcons: Record<StateLogicDirection, string> = {
  forward: 'i-iconoir-dot-arrow-right',
  backward: 'i-iconoir-dot-arrow-left',
  bidirectional: 'i-lucide-arrow-left-right'
};

const direction = computed<StateLogicDirection>(
  () => props.data?.direction ?? 'forward'
);

const directionIcon = computed(() => directionIcons[direction.value]);

const strokeColor = computed(
  () =>
    props.selected ? 'var(--xy-edge-stroke-selected)' : 'var(--xy-edge-stroke)'
);

const markerId = computed(() => `arrow-${props.id}`);

const markerStart = computed(() =>
  direction.value === 'backward' || direction.value === 'bidirectional'
    ? `url(#${markerId.value})`
    : undefined
);

const markerEnd = computed(() =>
  direction.value === 'forward' || direction.value === 'bidirectional'
    ? `url(#${markerId.value})`
    : undefined
);

const path = computed(() =>
  getBezierPath({
    sourceX: props.sourceX,
    sourceY: props.sourceY,
    sourcePosition: props.sourcePosition,
    targetX: props.targetX,
    targetY: props.targetY,
    targetPosition: props.targetPosition
  })
);

const edgePath = computed(() => path.value[0]);

const labelPosition = computed(() => ({
  x: path.value[1],
  y: path.value[2]
}));

function toggleDirection(): void {
  const currentIndex = directions.indexOf(direction.value);

  const nextDirection = directions[(currentIndex + 1) % directions.length]!;

  updateEdgeData(props.id, {
    direction: nextDirection
  });
}

async function removeEdge(): Promise<void> {
  await deleteElements({
    edges: [{ id: props.id }]
  });
}
</script>

<template>
  <defs>
    <marker
      :id="markerId"
      viewBox="0 0 10 10"
      refX="9"
      refY="5"
      markerWidth="6"
      markerHeight="6"
      orient="auto-start-reverse"
    >
      <path
        d="M 0 0 L 10 5 L 0 10 z"
        :fill="strokeColor"
      />
    </marker>
  </defs>

  <BaseEdge
    :id="id"
    :path="edgePath"
    :marker-end="markerEnd"
    :marker-start="markerStart"
    :interaction-width="20"
    :style="{
      ...style,
      stroke: strokeColor,
      strokeWidth: selected ? 2.5 : 1.5
    }"
  />

  <EdgeLabelRenderer>
    <div
      v-if="selected"
      class="absolute pointer-events-auto nodrag nopan"
      :style="{
        transform: `translate(-50%, -50%) translate(
          ${labelPosition.x}px,
          ${labelPosition.y}px
        )`
      }"
    >
      <UFieldGroup>
        <UButton
          :icon="directionIcon"
          color="neutral"
          variant="outline"
          aria-label="Changer la direction"
          @click.stop="toggleDirection"
        />
        <UButton
          color="neutral"
          variant="outline"
          icon="i-iconoir-xmark"
          aria-label="Supprimer la liaison"
          @click.stop="removeEdge"
        />
      </UFieldGroup>
    </div>
  </EdgeLabelRenderer>
</template>

<style>
.vue-flow__edgelabel-renderer {
  z-index: 1000;
}
</style>
