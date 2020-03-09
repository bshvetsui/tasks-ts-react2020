import React from 'react';
import styled from 'styled-components';
import { PriorityFilter } from '../types/board';

interface ToolbarProps {
  onCreateTask: () => void;
  priorityFilter: PriorityFilter;
  onPriorityFilterChange: (value: PriorityFilter) => void;
  showCompletedOnly?: boolean;
  onToggleCompletedOnly?: () => void;
}

const Bar = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
`;

const FilterGroup = styled.div`
  display: flex;
  gap: 12px;
  align-items: center;
  color: ${({ theme }) => theme.colors.textMuted};
`;

const Select = styled.select`
  background: ${({ theme }) => theme.colors.surfaceAlt};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  padding: 8px 12px;
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const Button = styled.button`
  background: ${({ theme }) => theme.colors.accent};
  border: none;
  padding: 10px 18px;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
  color: #fff;
  transition: background 0.2s ease;

  &:hover {
    background: ${({ theme }) => theme.colors.accentMuted};
  }
`;

const ToggleCompleted = styled.button<{ $active: boolean }>`
  border-radius: 8px;
  padding: 6px 12px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ $active, theme }) => ($active ? theme.colors.surfaceAlt : 'transparent')};
  color: ${({ $active, theme }) => ($active ? theme.colors.textPrimary : theme.colors.textMuted)};
  cursor: pointer;
`;

export const Toolbar: React.FC<ToolbarProps> = ({
  onCreateTask,
  priorityFilter,
  onPriorityFilterChange,
  showCompletedOnly = false,
  onToggleCompletedOnly,
}) => (
  <Bar>
    <FilterGroup>
      <span>Приоритет:</span>
      <Select value={priorityFilter} onChange={(event) => onPriorityFilterChange(event.target.value as PriorityFilter)}>
        <option value="all">Все</option>
        <option value="high">High</option>
        <option value="medium">Medium</option>
        <option value="low">Low</option>
      </Select>
      {onToggleCompletedOnly && (
        <ToggleCompleted type="button" $active={showCompletedOnly} onClick={onToggleCompletedOnly}>
          Только завершенные
        </ToggleCompleted>
      )}
    </FilterGroup>
    <Button type="button" onClick={onCreateTask}>
      Новая задача
    </Button>
  </Bar>
);
