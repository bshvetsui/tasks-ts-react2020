import React from 'react';
import { Droppable } from 'react-beautiful-dnd';
import styled from 'styled-components';
import { Column as ColumnType, LabelInfo, PriorityFilter } from '../types/board';
import { TaskCard } from './TaskCard';

interface ColumnProps {
  column: ColumnType;
  labelLookup: Record<string, LabelInfo>;
  onTaskClick: (taskId: string) => void;
  activePriority: PriorityFilter;
}

const ColumnShell = styled.div`
  background: ${({ theme }) => theme.colors.surfaceAlt};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 16px;
  padding: 16px;
  min-width: 280px;
  display: flex;
  flex-direction: column;
`;

const ColumnHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
`;

const Title = styled.h3`
  margin: 0;
  font-size: 16px;
`;

const Counter = styled.span`
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textMuted};
`;

const TasksPlaceholder = styled.div<{ $isDraggingOver: boolean }>`
  flex: 1;
  min-height: 40px;
  border: 2px dashed ${({ theme, $isDraggingOver }) => ($isDraggingOver ? theme.colors.accent : 'transparent')};
  border-radius: 12px;
  padding: 4px;
`;

export const Column: React.FC<ColumnProps> = ({ column, labelLookup, onTaskClick, activePriority }) => (
  <ColumnShell>
    <ColumnHeader>
      <Title>{column.title}</Title>
      <Counter>{column.tasks.length}</Counter>
    </ColumnHeader>
    <Droppable droppableId={column.id}>
      {(provided, snapshot) => (
        <TasksPlaceholder
          ref={provided.innerRef}
          {...provided.droppableProps}
          $isDraggingOver={snapshot.isDraggingOver}
        >
          {column.tasks.map((task, index) => (
            <TaskCard
              key={task.id}
              task={task}
              index={index}
              labelLookup={labelLookup}
              onClick={onTaskClick}
              activePriority={activePriority}
            />
          ))}
          {provided.placeholder}
        </TasksPlaceholder>
      )}
    </Droppable>
  </ColumnShell>
);
