import { useState } from 'react';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragOverEvent,
  DragEndEvent,
} from '@dnd-kit/core';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Column, Task } from '@/types';
import { KanbanColumn } from './KanbanColumn';
import { TaskCard } from './TaskCard';
import { tasksApi } from '@/api/tasks';
import { getSocket } from '@/lib/socket';

interface KanbanBoardProps {
  columns: Column[];
  onCreateTask: (columnId: string) => void;
  projectId: string;
}

export const KanbanBoard: React.FC<KanbanBoardProps> = ({
  columns,
  onCreateTask,
  projectId,
}) => {
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [localColumns, setLocalColumns] = useState<Column[]>(columns);
  const queryClient = useQueryClient();

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const moveMutation = useMutation({
    mutationFn: ({ taskId, data }: { taskId: string; data: any }) =>
      tasksApi.moveTask(taskId, data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['tasks', projectId] });
      const socket = getSocket();
      if (socket) {
        socket.emit('task-moved', { projectId, task: data.task });
      }
    },
  });

  // Update local columns when props change
  if (JSON.stringify(columns) !== JSON.stringify(localColumns)) {
    setLocalColumns(columns);
  }

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const task = localColumns
      .flatMap((col) => col.tasks)
      .find((t) => t.id === active.id);
    setActiveTask(task || null);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    // Find source and destination columns
    const activeColumn = localColumns.find((col) =>
      col.tasks.some((task) => task.id === activeId)
    );
    const overColumn =
      localColumns.find((col) => col.id === overId) ||
      localColumns.find((col) => col.tasks.some((task) => task.id === overId));

    if (!activeColumn || !overColumn) return;

    if (activeColumn.id !== overColumn.id) {
      setLocalColumns((cols) => {
        const activeItems = activeColumn.tasks;
        const overItems = overColumn.tasks;

        const activeIndex = activeItems.findIndex((task) => task.id === activeId);
        const overIndex = overId in overItems
          ? overItems.findIndex((task) => task.id === overId)
          : overItems.length;

        const newActiveItems = activeItems.filter((task) => task.id !== activeId);
        const movedTask = activeItems[activeIndex];
        const newOverItems = [
          ...overItems.slice(0, overIndex),
          movedTask,
          ...overItems.slice(overIndex),
        ];

        return cols.map((col) => {
          if (col.id === activeColumn.id) {
            return { ...col, tasks: newActiveItems };
          }
          if (col.id === overColumn.id) {
            return { ...col, tasks: newOverItems };
          }
          return col;
        });
      });
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);

    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    const activeColumn = localColumns.find((col) =>
      col.tasks.some((task) => task.id === activeId)
    );
    const overColumn =
      localColumns.find((col) => col.id === overId) ||
      localColumns.find((col) => col.tasks.some((task) => task.id === overId));

    if (!activeColumn || !overColumn) return;

    const activeTask = activeColumn.tasks.find((task) => task.id === activeId);
    if (!activeTask) return;

    // Calculate new position
    const overIndex = overColumn.tasks.findIndex((task) => task.id === overId);
    const newPosition = overIndex >= 0 ? overIndex : overColumn.tasks.length;

    // Call API to move task
    moveMutation.mutate({
      taskId: activeId,
      data: {
        columnId: overColumn.id,
        position: newPosition,
      },
    });
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="flex space-x-6 overflow-x-auto pb-4">
        {localColumns.map((column) => (
          <KanbanColumn
            key={column.id}
            column={column}
            onCreateTask={onCreateTask}
          />
        ))}
      </div>

      <DragOverlay>
        {activeTask ? <TaskCard task={activeTask} isDragging /> : null}
      </DragOverlay>
    </DndContext>
  );
};

