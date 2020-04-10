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
  collapsed?: boolean;
  onToggleCollapse?: (columnId: string) => void;
  onToggleComplete?: (taskId: string) => void;
  limit?: number;
  focused?: boolean;
  onFocus?: (columnId: string) => void;
  compact?: boolean;
  selectionMode?: boolean;
  selectedTaskIds?: Set<string>;
  onToggleSelect?: (taskId: string) => void;
  onMove?: (columnId: string, direction: 'left' | 'right') => void;
  searchQuery?: string;
  onTogglePin?: (taskId: string) => void;
  onSnoozeReminder?: (taskId: string) => void;
}

const ColumnShell = styled.div<{ $dimmed: boolean }>`
  background: ${({ theme }) => theme.colors.surfaceAlt};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 16px;
  padding: 16px;
  min-width: 280px;
  display: flex;
  flex-direction: column;
  opacity: ${({ $dimmed }) => ($dimmed ? 0.4 : 1)};
  transition: opacity 0.2s ease;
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

const Counter = styled.span<{ $exceeded: boolean }>`
  font-size: 12px;
  color: ${({ theme, $exceeded }) => ($exceeded ? theme.colors.danger : theme.colors.textMuted)};
  font-weight: ${({ $exceeded }) => ($exceeded ? 700 : 400)};
`;

const CollapseButton = styled.button`
  border: none;
  background: transparent;
  color: ${({ theme }) => theme.colors.textMuted};
  cursor: pointer;
  font-size: 12px;
  margin-left: 8px;
`;

const FocusButton = styled(CollapseButton)`
  color: ${({ theme }) => theme.colors.accent};
`;

const MoveButton = styled(CollapseButton)`
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const TasksPlaceholder = styled.div<{ $isDraggingOver: boolean }>`
  flex: 1;
  min-height: 40px;
  border: 2px dashed ${({ theme, $isDraggingOver }) => ($isDraggingOver ? theme.colors.accent : 'transparent')};
  border-radius: 12px;
  padding: 4px;
`;

const ProgressBar = styled.div`
  height: 4px;
  border-radius: 999px;
  background: ${({ theme }) => theme.colors.border};
  margin-bottom: 8px;
  overflow: hidden;
`;

const ProgressValue = styled.div<{ $value: number }>`
  height: 4px;
  width: ${({ $value }) => `${$value}%`};
  background: ${({ theme }) => theme.colors.accent};
`;

export const Column: React.FC<ColumnProps> = ({
  column,
  labelLookup,
  onTaskClick,
  activePriority,
  collapsed = false,
  onToggleCollapse,
  onToggleComplete,
  limit,
  focused = true,
  onFocus,
  compact = false,
  selectionMode = false,
  selectedTaskIds,
  onToggleSelect,
  onMove,
  searchQuery,
  onTogglePin,
  onSnoozeReminder,
}) => (
  <ColumnShell $dimmed={!focused}>
    <ColumnHeader>
      <Title>{column.title}</Title>
      <div>
        <Counter $exceeded={limit ? column.tasks.length > limit : false}>
          {limit ? `${column.tasks.length}/${limit}` : column.tasks.length}
        </Counter>
        {onToggleCollapse && (
          <CollapseButton type="button" onClick={() => onToggleCollapse(column.id)}>
            {collapsed ? 'Развернуть' : 'Свернуть'}
          </CollapseButton>
        )}
        {onFocus && (
          <FocusButton type="button" onClick={() => onFocus(column.id)}>
            {focused ? 'Снять фокус' : 'Фокус'}
          </FocusButton>
        )}
        {onMove && (
          <>
            <MoveButton type="button" onClick={() => onMove(column.id, 'left')}>
              ←
            </MoveButton>
            <MoveButton type="button" onClick={() => onMove(column.id, 'right')}>
              →
            </MoveButton>
          </>
        )}
      </div>
    </ColumnHeader>
    <ProgressBar>
      <ProgressValue
        $value={Math.min(
          100,
          (column.tasks.filter((task) => task.completed).length / Math.max(column.tasks.length || 1, 1)) * 100,
        )}
      />
    </ProgressBar>
    {!collapsed && (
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
                onToggleComplete={onToggleComplete}
                compact={compact}
                selectionMode={selectionMode}
                selected={Boolean(selectedTaskIds?.has(task.id))}
                onSelectChange={onToggleSelect}
                searchQuery={searchQuery}
                onTogglePin={onTogglePin}
                onSnoozeReminder={onSnoozeReminder}
              />
            ))}
            {provided.placeholder}
          </TasksPlaceholder>
        )}
      </Droppable>
    )}
  </ColumnShell>
);
