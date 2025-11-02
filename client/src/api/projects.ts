import api from '@/lib/axios';
import { Project, CreateProjectDto } from '@/types';

export const projectsApi = {
  getProjects: async (): Promise<{ projects: Project[] }> => {
    const response = await api.get<{ projects: Project[] }>('/projects');
    return response.data;
  },

  getProject: async (id: string): Promise<{ project: Project }> => {
    const response = await api.get<{ project: Project }>(`/projects/${id}`);
    return response.data;
  },

  createProject: async (data: CreateProjectDto): Promise<{ project: Project }> => {
    const response = await api.post<{ project: Project }>('/projects', data);
    return response.data;
  },

  updateProject: async (
    id: string,
    data: CreateProjectDto
  ): Promise<{ project: Project }> => {
    const response = await api.put<{ project: Project }>(`/projects/${id}`, data);
    return response.data;
  },

  deleteProject: async (id: string): Promise<void> => {
    await api.delete(`/projects/${id}`);
  },
};

