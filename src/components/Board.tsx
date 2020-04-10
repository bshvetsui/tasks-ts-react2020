import React from 'react';
import styled from 'styled-components';
import { Column as ColumnType, LabelInfo, PriorityFilter } from '../types/board';
import { Column } from './Column';

interface BoardProps {
  columns: ColumnType[];
  labelLookup: Record<string, LabelInfo>;
  onTaskClick: (taskId: string) => void;
  activePriority: PriorityFilter;
  collapsedColumns?: Record<string, boolean>;
  onToggleCollapse?: (columnId: string) => void;
  onToggleComplete?: (taskId: string) => void;
  limits?: Record<string, number>;
  focusedColumnId?: string | null;
  onFocusColumn?: (columnId: string) => void;
  compact?: boolean;
  selectionMode?: boolean;
  selectedTaskIds?: Set<string>;
  onToggleSelect?: (taskId: string) => void;
  onMoveColumn?: (columnId: string, direction: 'left' | 'right') => void;
  searchQuery?: string;
  onTogglePin?: (taskId: string) => void;
  onSnoozeReminder?: (taskId: string) => void;
}

const BoardShell = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 20px;
  width: 100%;
`;

export const Board: React.FC<BoardProps> = ({
  columns,
  labelLookup,
  onTaskClick,
  activePriority,
  collapsedColumns,
  onToggleCollapse,
  onToggleComplete,
  limits,
  focusedColumnId,
  onFocusColumn,
  compact = false,
  selectionMode = false,
  selectedTaskIds,
  onToggleSelect,
  onMoveColumn,
  searchQuery,
  onTogglePin,
  onSnoozeReminder,
}) => (
  <BoardShell>
    {columns.map((column) => (
      <Column
        key={column.id}
        column={column}
        labelLookup={labelLookup}
        onTaskClick={onTaskClick}
        activePriority={activePriority}
        collapsed={Boolean(collapsedColumns?.[column.id])}
        onToggleCollapse={onToggleCollapse}
        onToggleComplete={onToggleComplete}
        limit={limits?.[column.id]}
        focused={focusedColumnId ? column.id === focusedColumnId : true}
        onFocus={onFocusColumn}
        compact={compact}
        selectionMode={selectionMode}
        selectedTaskIds={selectedTaskIds}
        onToggleSelect={onToggleSelect}
        onMove={onMoveColumn}
        searchQuery={searchQuery}
        onTogglePin={onTogglePin}
        onSnoozeReminder={onSnoozeReminder}
      />
    ))}
  </BoardShell>
);
