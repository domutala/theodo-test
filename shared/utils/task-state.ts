import type { TaskStateModel } from '~~/shared/types/task';

export function canTransition(
  model: TaskStateModel,
  from?: string,
  to?: string
): boolean {
  // Un élément peut être réordonné sans changer d'état.
  if (from === to) return true;

  // Une destination absente ne représente pas une transition valide.
  if (!to) return false;

  if (!model.states.some((state) => state.id === to)) {
    return false;
  }

  // Sans état initial, seule la règle de démarrage du modèle s'applique.
  if (!from) {
    return model.startState ? model.startState === to : true;
  }

  return model.logic.some((transition) => {
    const forward = transition.from === from && transition.to === to;
    const backward = transition.from === to && transition.to === from;

    switch (transition.direction) {
      case 'forward':
        return forward;

      case 'backward':
        return backward;

      case 'bidirectional':
        return forward || backward;

      default:
        return false;
    }
  });
}
