import cloneDeep from 'lodash/cloneDeep.js';
import assign from 'lodash/assign.js';

import type { Project } from '~~/shared/types/project.js';
import type { Task } from '~~/shared/types/task.js';
import { useSettingsStore } from '~/store/settings';

export const useProjectStore = defineStore(
  'projects',
  () => {
    const projects = ref<Record<string, Project>>({});
    const tasks = ref<Task[]>([]);
    const isLoadingTasks = ref(false);
    const { $csrfFetch } = useNuxtApp();
    const settingsStore = useSettingsStore();

    function setProjet(value: Omit<Project, 'id'> & { id?: string }) {
      const id = value.id ?? crypto.randomUUID();
      const project = projects.value[id];

      if (project) {
        value = assign({}, project, value);
      }

      projects.value = {
        ...projects.value,
        [id]: cloneDeep({ ...value, id })
      };

      return projects.value[id]!;
    }

    async function saveProject(
      value: Omit<Project, 'id'> & { id?: string }
    ): Promise<Project> {
      const project = setProjet(value);

      if (!settingsStore.isSyncEnabled) return project;

      const savedProject = await $csrfFetch<Project>('/api/projects', {
        method: 'POST',
        body: project
      });

      projects.value = { ...projects.value, [savedProject.id]: savedProject };
      return savedProject;
    }

    async function loadProjects(): Promise<void> {
      if (!settingsStore.isSyncEnabled) return;

      const remoteProjects = await $fetch<Project[]>('/api/projects');
      projects.value = Object.fromEntries(
        remoteProjects.map((project) => [project.id, cloneDeep(project)])
      );
    }

    function setTask(task: Task): void {
      const index = tasks.value.findIndex((item) => item.id === task.id);

      const value = cloneDeep(task);

      if (index === -1) {
        tasks.value.push(value);
      } else {
        tasks.value[index] = value;
      }
    }

    async function saveTask(task: Task): Promise<void> {
      setTask(task);

      if (!settingsStore.isSyncEnabled) return;

      await $csrfFetch('/api/tasks', {
        method: 'POST',
        body: task
      });
    }

    async function loadTasks(projectId: string): Promise<void> {
      if (!settingsStore.isSyncEnabled) return;

      isLoadingTasks.value = true;

      try {
        const remoteTasks = await $fetch<Task[]>('/api/tasks', {
          query: { project: projectId }
        });

        if (remoteTasks.length === 0) {
          const localTasks = getTasks(projectId);
          await Promise.all(localTasks.map((task) => saveTask(task)));
          return;
        }

        setTasks(projectId, remoteTasks);
      } finally {
        isLoadingTasks.value = false;
      }
    }

    function setTasks(projectId: string, projectTasks: Task[]): void {
      const remainingTasks = tasks.value.filter(
        (task) => task.project !== projectId
      );

      tasks.value = [
        ...remainingTasks,
        ...cloneDeep(projectTasks).map((task) => ({
          ...task,
          project: projectId
        }))
      ];
    }

    function getTasks(projectId: string): Task[] {
      return tasks.value.filter((task) => task.project === projectId);
    }

    return {
      projects,
      setProjet,
      saveProject,
      loadProjects,
      tasks,
      isLoadingTasks,
      setTask,
      saveTask,
      loadTasks,
      getTasks,
      setTasks
    };
  },

  { persist: { omit: ['isLoadingTasks'] } }
);
