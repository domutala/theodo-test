import type { PiniaPluginContext } from 'pinia';
import factory from '~~/server/utils/factory';

declare module 'pinia' {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  export interface DefineStoreOptionsBase<S, Store> {
    persist?:
      | boolean
      | {
          key?: string;
          pick?: string[];
          omit?: string[];
        };
  }
}

function PiniaPersistence({ store, options }: PiniaPluginContext) {
  const persist = options.persist ?? true;
  if (!persist) return;
  // Le plugin ne peut pas accéder au stockage pendant le rendu côté serveur.
  if (typeof localStorage === 'undefined') return;

  const cfg = persist === true ? {} : persist;
  const storageKey = cfg.key ?? `pinia:${store.$id}`;

  const select = (state: Record<string, unknown>) => {
    const keys = (cfg.pick ?? Object.keys(state)).filter(
      (k) => !cfg.omit?.includes(k)
    );
    return Object.fromEntries(
      keys.filter((k) => k in state).map((k) => [k, state[k]])
    ) as unknown as Parameters<typeof store.$patch>[0];
  };

  try {
    const saved = localStorage.getItem(storageKey);
    if (saved) store.$patch(select(factory.json.parse(saved)));
  } catch (error) {
    console.error(`[persist] lecture impossible pour "${storageKey}"`, error);
    // Une donnée illisible ne doit pas empêcher le store de fonctionner.
    localStorage.removeItem(storageKey);
  }

  store.$subscribe(
    (_mutation, state) => {
      try {
        localStorage.setItem(
          storageKey,
          factory.json.stringify(select(state as Record<string, unknown>))
        );
      } catch (error) {
        console.error(
          `[persist] écriture impossible pour "${storageKey}"`,
          error
        );
      }
    },

    { detached: true, deep: true }
  );
}

export default defineNuxtPlugin(({ $pinia }) => {
  $pinia.use(PiniaPersistence);
});
