<script setup lang="ts">
type IconCollection = 'lucide' | 'iconoir' | 'octicon';

const model = defineModel<string | null>({
  default: null
});

const props = withDefaults(
  defineProps<{
    placeholder?: string;
    disabled?: boolean;
    clearable?: boolean;
    pageSize?: number;
  }>(),
  {
    placeholder: 'Sélectionner une icône',
    disabled: false,
    clearable: true,
    pageSize: 96
  }
);

const collections: {
  label: string;
  value: IconCollection;
}[] = [
  { label: 'Lucide', value: 'lucide' },
  { label: 'Iconoir', value: 'iconoir' },
  { label: 'Octicons', value: 'octicon' }
];

const loaders = {
  lucide: () => import('@iconify-json/lucide/icons.json'),
  iconoir: () => import('@iconify-json/iconoir/icons.json'),
  octicon: () => import('@iconify-json/octicon/icons.json')
} satisfies Record<IconCollection, () => Promise<unknown>>;

const open = ref(false);
const search = ref('');
const collection = ref<IconCollection>('octicon');
const loading = ref(false);
const error = ref(false);
const page = ref(1);

const cache = shallowReactive<Partial<Record<IconCollection, string[]>>>({});

let requestId = 0;

async function loadCollection(value: IconCollection) {
  const currentRequest = ++requestId;

  error.value = false;

  if (cache[value]) {
    loading.value = false;
    return;
  }

  loading.value = true;

  try {
    const { default: iconSet } = await loaders[value]();

    cache[value] = Object.keys(iconSet.icons).sort();
  } catch {
    if (currentRequest === requestId) {
      error.value = true;
    }
  } finally {
    if (currentRequest === requestId) {
      loading.value = false;
    }
  }
}

const filteredIcons = computed(() => {
  const query = search.value.trim().toLowerCase().replace(/\s+/g, '-');

  return (cache[collection.value] ?? []).filter((name) => name.includes(query));
});

const visibleIcons = computed(() =>
  filteredIcons.value.slice(0, page.value * props.pageSize)
);

const hasMore = computed(
  () => visibleIcons.value.length < filteredIcons.value.length
);

function getIconName(name: string): string {
  return `i-${collection.value}-${name}`;
}

function selectIcon(name: string): void {
  model.value = getIconName(name);
  open.value = false;
}

function clearIcon(): void {
  model.value = null;
}

function loadMore(): void {
  page.value++;
}

watch([collection, search], () => {
  page.value = 1;
});

watch([open, collection], ([isOpen, value]) => {
  if (isOpen) {
    void loadCollection(value);
  }
});

watch(open, (isOpen) => {
  if (!isOpen) return;

  search.value = '';
  page.value = 1;

  const currentCollection = collections.find(({ value }) =>
    model.value?.startsWith(`i-${value}-`)
  );

  if (currentCollection) {
    collection.value = currentCollection.value;
  }
});
</script>

<template>
  <UPopover
    v-model:open="open"
    :content="{
      align: 'start',
      side: 'bottom',
      sideOffset: 8
    }"
  >
    <slot>
      <UButton
        :disabled="disabled"
        :icon="model || 'i-lucide-image'"
        color="neutral"
        variant="outline"
        trailing-icon="i-lucide-chevrons-up-down"
        class="w-full justify-between"
      >
        <span class="truncate">
          {{ model || placeholder }}
        </span>
      </UButton>
    </slot>

    <template #content>
      <div class="w-150 max-w-[calc(100vw-2rem)]">
        <div class="space-y-3 border-b border-default p-3">
          <UInput
            v-model="search"
            icon="i-lucide-search"
            placeholder="Rechercher une icône..."
            autofocus
            class="w-full"
          />

          <USelect
            v-model="collection"
            :items="collections"
            class="w-full"
          />

          <div class="flex items-center justify-between">
            <span class="text-xs text-muted">
              {{ filteredIcons.length }} icônes
            </span>

            <UButton
              v-if="clearable && model"
              icon="i-lucide-x"
              label="Effacer"
              color="neutral"
              variant="ghost"
              size="xs"
              @click="clearIcon"
            />
          </div>
        </div>

        <div
          v-if="loading"
          class="flex h-64 items-center justify-center"
        >
          <UIcon
            name="i-lucide-loader-circle"
            class="size-6 animate-spin text-muted"
          />
        </div>

        <div
          v-else-if="error"
          class="flex h-64 flex-col items-center justify-center gap-3"
        >
          <span class="text-sm text-muted">
            Impossible de charger les icônes.
          </span>

          <UButton
            label="Réessayer"
            color="neutral"
            variant="outline"
            size="xs"
            @click="loadCollection(collection)"
          />
        </div>

        <div
          v-else-if="!filteredIcons.length"
          class="flex h-64 flex-col items-center justify-center gap-2"
        >
          <UIcon
            name="i-lucide-search-x"
            class="size-8 text-muted"
          />

          <span class="text-sm text-muted"> Aucune icône trouvée </span>
        </div>

        <div
          v-else
          class="max-h-72 overflow-y-auto p-3"
        >
          <div class="grid grid-cols-7 gap-1">
            <UTooltip
              v-for="name in visibleIcons"
              :key="getIconName(name)"
              :text="name"
              :delay-duration="400"
            >
              <button
                type="button"
                :aria-label="name"
                :aria-pressed="model === getIconName(name)"
                class="flex aspect-square cursor-pointer items-center justify-center rounded-md border transition-colors"
                :class="
                  model === getIconName(name)
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-transparent hover:bg-elevated'
                "
                @click="selectIcon(name)"
              >
                <UIcon
                  :name="getIconName(name)"
                  class="size-5"
                />
              </button>
            </UTooltip>
          </div>

          <UButton
            v-if="hasMore"
            label="Afficher plus"
            color="neutral"
            variant="soft"
            block
            size="xs"
            class="mt-3"
            @click="loadMore"
          />
        </div>

        <div
          v-if="model"
          class="flex items-center gap-2 border-t border-default p-3"
        >
          <UIcon
            :name="model"
            class="size-5 shrink-0 text-primary"
          />

          <span class="truncate text-xs text-muted">
            {{ model }}
          </span>
        </div>
      </div>
    </template>
  </UPopover>
</template>
