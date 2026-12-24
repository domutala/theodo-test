import type { Edge, Node } from '@xyflow/vue';

export type Task = {
  id: string;
  title: string;
  description?: string;
  state?: string;
  project: string;
};

export type TaskState = {
  id: string;
  title: string;
  color?: `#${string}`;
  icon?: string;
  lock?: boolean;
};

export type TaskStateModel = {
  id: string;
  name?: string;
  states: TaskState[];
  startState?: string;

  logic: {
    from: string;
    to: string;
    direction: StateLogicDirection;
  }[];

  edges: Edge[];
  nodes: Node<TaskState>[];
};

export type StateLogicDirection = 'forward' | 'backward' | 'bidirectional';

export const taskExemples: Task[] = [
  {
    id: 'a8f3c912-7b24-4e56-9d01-2c8f4a6b3e10',
    title: 'Initialiser le dépôt GitHub',
    description:
      'Configurer la structure du projet, les dépendances et les fichiers de configuration.',
    project: 'dac9852f-ae59-4845-91c2-d352a8d440c2'
  },
  {
    id: 'c6a1f839-5d42-4b07-ae23-9f8c1b7d2e64',
    title: 'Configurer GitHub Actions',
    description:
      'Automatiser les tests, la vérification des types, le lint et le build.',
    project: 'dac9852f-ae59-4845-91c2-d352a8d440c2',
    state: '2d3340bf-b1c5-4c32-bd97-cfcbfbd2e8f4'
  },
  {
    id: 'd4b8c217-9e63-4a51-bf08-3a6d7c2e5f91',
    title: 'Implémenter les fonctionnalités principales',
    description:
      'Développer les fonctionnalités essentielles de la première version.',
    project: 'dac9852f-ae59-4845-91c2-d352a8d440c2',
    state: '2d3340bf-b1c5-4c32-bd97-cfcbfbd2e8f4'
  },
  {
    id: '0d8b6f43-3e72-4a19-8c54-9a1d5e7b2c86',
    title: 'Automatiser la publication sur npm',
    description:
      'Configurer le versionnement, la création des releases GitHub et la publication du package.',
    project: 'dac9852f-ae59-4845-91c2-d352a8d440c2',
    state: 'n1'
  },
  {
    id: 'e9c2a764-1f85-4d39-8b62-5c7e3a1d9f04',
    title: 'Mettre en place les tests unitaires',
    description:
      'Couvrir les fonctionnalités principales et les cas limites avec Vitest.',
    project: 'dac9852f-ae59-4845-91c2-d352a8d440c2',
    state: 'a56307e9-3b8c-4696-b33c-71bd73be0fe9'
  },
  {
    id: 'b2d7e405-3a81-4c92-8f16-7e9b2d5a4c03',
    title: 'Définir l’architecture du projet',
    description:
      'Organiser les modules, les responsabilités et les interfaces publiques.',
    project: 'dac9852f-ae59-4845-91c2-d352a8d440c2',
    state: 'n1'
  },
  {
    id: '7a3e9c52-6b14-4f68-9d27-1e5c8a4b2f03',
    title: 'Rédiger la documentation technique',
    description:
      'Documenter l’installation, la configuration, les API et les exemples d’utilisation.',
    project: 'dac9852f-ae59-4845-91c2-d352a8d440c2',
    state: 'n1'
  },
  {
    id: '9c7a4e16-2d58-4b93-af61-4b8e2c7d5a09',
    title: 'Préparer la première version stable',
    description:
      'Finaliser les fonctionnalités, corriger les anomalies et rédiger le changelog.',
    project: 'dac9852f-ae59-4845-91c2-d352a8d440c2',
    state: 'n1'
  },
  {
    id: '8b5f2d91-7a36-4c04-b812-6e3a9d5c1f78',
    title: 'Optimiser les performances',
    description:
      'Identifier les goulots d’étranglement et réduire les opérations inutiles.',
    project: 'dac9852f-ae59-4845-91c2-d352a8d440c2',
    state: '94e6ac75-3bc7-4ee4-9885-f9ad0dde5683'
  },
  {
    id: 'f1d6b308-4c97-4e82-a513-8d2f6b9c7a45',
    title: 'Améliorer la gestion des erreurs',
    description:
      'Standardiser les exceptions et améliorer les messages d’erreur.',
    project: 'dac9852f-ae59-4845-91c2-d352a8d440c2',
    state: '94e6ac75-3bc7-4ee4-9885-f9ad0dde5683'
  }
];
