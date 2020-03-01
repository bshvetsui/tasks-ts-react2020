import React from 'react';
import styled from 'styled-components';
import { Column as ColumnType, LabelInfo, PriorityFilter } from '../types/board';
import { Column } from './Column';

interface BoardProps {
  columns: ColumnType[];
  labelLookup: Record<string, LabelInfo>;
  onTaskClick: (taskId: string) => void;
  activePriority: PriorityFilter;
}

const BoardShell = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 20px;
  width: 100%;
`;

export const Board: React.FC<BoardProps> = ({ columns, labelLookup, onTaskClick, activePriority }) => (
  <BoardShell>
    {columns.map((column) => (
      <Column
        key={column.id}
        column={column}
        labelLookup={labelLookup}
        onTaskClick={onTaskClick}
        activePriority={activePriority}
      />
    ))}
  </BoardShell>
);
