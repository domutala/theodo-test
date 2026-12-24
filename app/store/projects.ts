import cloneDeep from 'lodash/cloneDeep.js';
import assign from 'lodash/assign.js';

import type { Project } from '~~/shared/types/project.js';
import type { Task } from '~~/shared/types/task.js';

export const useProjectStore = defineStore(
  'projects',
  () => {
    const projects = ref<Record<string, Project>>({});
    const tasks = ref<Task[]>(taskExemples);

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

    function setTask(task: Task): void {
      const index = tasks.value.findIndex((item) => item.id === task.id);

      const value = cloneDeep(task);

      if (index === -1) {
        tasks.value.push(value);
      } else {
        tasks.value[index] = value;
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

    return { projects, setProjet, tasks, setTask, getTasks, setTasks };
  },

  { persist: true }
);
