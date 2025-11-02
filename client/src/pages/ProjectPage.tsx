import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Layout } from '@/components/Layout';
import { KanbanBoard } from '@/components/KanbanBoard';
import { CreateTaskModal } from '@/components/CreateTaskModal';
import { projectsApi } from '@/api/projects';
import { tasksApi } from '@/api/tasks';
import { initSocket, connectSocket, disconnectSocket, getSocket } from '@/lib/socket';
import { Task } from '@/types';

export const ProjectPage = () => {
  const { id } = useParams<{ id: string }>();
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [selectedColumnId, setSelectedColumnId] = useState<string>('');
  const queryClient = useQueryClient();

  const { data: projectData } = useQuery({
    queryKey: ['project', id],
    queryFn: () => projectsApi.getProject(id!),
    enabled: !!id,
  });

  const { data: tasksData } = useQuery({
    queryKey: ['tasks', id],
    queryFn: () => tasksApi.getTasks(id!),
    enabled: !!id,
  });

  // Socket.io integration
  useEffect(() => {
    if (!id) return;

    const socket = initSocket();
    connectSocket();

    socket.emit('join-project', id);

    // Listen for real-time updates
    socket.on('task-created', () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', id] });
    });

    socket.on('task-updated', () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', id] });
    });

    socket.on('task-deleted', () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', id] });
    });

    socket.on('task-moved', () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', id] });
    });

    return () => {
      socket.emit('leave-project', id);
      socket.off('task-created');
      socket.off('task-updated');
      socket.off('task-deleted');
      socket.off('task-moved');
      disconnectSocket();
    };
  }, [id, queryClient]);

  const handleCreateTask = (columnId: string) => {
    setSelectedColumnId(columnId);
    setIsTaskModalOpen(true);
  };

  const handleTaskCreated = (task: Task) => {
    const socket = getSocket();
    if (socket) {
      socket.emit('task-created', { projectId: id, task });
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {projectData?.project.title}
          </h1>
          {projectData?.project.description && (
            <p className="text-gray-600 mt-2">{projectData.project.description}</p>
          )}
        </div>

        <KanbanBoard
          columns={tasksData?.columns || []}
          onCreateTask={handleCreateTask}
          projectId={id!}
        />
      </div>

      <CreateTaskModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        columnId={selectedColumnId}
        projectId={id!}
        onTaskCreated={handleTaskCreated}
      />
    </Layout>
  );
};

