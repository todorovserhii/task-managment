import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { Task, Priority } from '@/types';
import { tasksApi } from '@/api/tasks';
import { TaskModal } from './TaskModal';

interface TaskCardProps {
  task: Task;
  isDragging?: boolean;
}

const priorityColors = {
  [Priority.LOW]: 'bg-gray-100 text-gray-700',
  [Priority.MEDIUM]: 'bg-blue-100 text-blue-700',
  [Priority.HIGH]: 'bg-orange-100 text-orange-700',
  [Priority.URGENT]: 'bg-red-100 text-red-700',
};

const priorityLabels = {
  [Priority.LOW]: 'Низкий',
  [Priority.MEDIUM]: 'Средний',
  [Priority.HIGH]: 'Высокий',
  [Priority.URGENT]: 'Срочно',
};

export const TaskCard: React.FC<TaskCardProps> = ({ task, isDragging }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const queryClient = useQueryClient();

  const deleteMutation = useMutation({
    mutationFn: tasksApi.deleteTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('Вы уверены, что хотите удалить эту задачу?')) {
      deleteMutation.mutate(task.id);
    }
  };

  return (
    <>
      <div
        onClick={() => setIsModalOpen(true)}
        className={`bg-white rounded-lg p-4 shadow-sm hover:shadow-md transition cursor-pointer ${
          isDragging ? 'rotate-3' : ''
        }`}
      >
        <div className="flex justify-between items-start mb-2">
          <h4 className="font-medium text-gray-900 flex-1">{task.title}</h4>
          <button
            onClick={handleDelete}
            className="text-gray-400 hover:text-red-600 transition ml-2"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {task.description && (
          <p className="text-sm text-gray-600 mb-3 line-clamp-2">
            {task.description}
          </p>
        )}

        <div className="flex items-center justify-between">
          <span
            className={`text-xs px-2 py-1 rounded-full font-medium ${
              priorityColors[task.priority]
            }`}
          >
            {priorityLabels[task.priority]}
          </span>

          {task.assignee && (
            <div className="flex items-center space-x-1">
              {task.assignee.avatar ? (
                <img
                  src={task.assignee.avatar}
                  alt={task.assignee.name}
                  className="w-6 h-6 rounded-full"
                />
              ) : (
                <div className="w-6 h-6 bg-primary-600 rounded-full flex items-center justify-center">
                  <span className="text-white text-xs">
                    {task.assignee.name.charAt(0).toUpperCase()}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {task.dueDate && (
          <div className="mt-2 text-xs text-gray-500 flex items-center space-x-1">
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
            <span>{format(new Date(task.dueDate), 'dd.MM.yyyy')}</span>
          </div>
        )}
      </div>

      <TaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        task={task}
      />
    </>
  );
};

