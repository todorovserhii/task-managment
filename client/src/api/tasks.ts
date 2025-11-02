import api from '@/lib/axios';
import { Task, Column, CreateTaskDto, UpdateTaskDto, MoveTaskDto } from '@/types';

export const tasksApi = {
  getTasks: async (projectId: string): Promise<{ columns: Column[] }> => {
    const response = await api.get<{ columns: Column[] }>(
      `/tasks/project/${projectId}`
    );
    return response.data;
  },

  createTask: async (data: CreateTaskDto): Promise<{ task: Task }> => {
    const response = await api.post<{ task: Task }>('/tasks', data);
    return response.data;
  },

  updateTask: async (id: string, data: UpdateTaskDto): Promise<{ task: Task }> => {
    const response = await api.put<{ task: Task }>(`/tasks/${id}`, data);
    return response.data;
  },

  deleteTask: async (id: string): Promise<void> => {
    await api.delete(`/tasks/${id}`);
  },

  moveTask: async (id: string, data: MoveTaskDto): Promise<{ task: Task }> => {
    const response = await api.patch<{ task: Task }>(`/tasks/${id}/move`, data);
    return response.data;
  },
};

