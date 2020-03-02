import React from 'react';
import styled from 'styled-components';
import { BoardMetrics } from '../hooks/useBoardMetrics';

interface SummaryBarProps {
  metrics: BoardMetrics;
}

const Bar = styled.section`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 12px;
  margin-bottom: 20px;
`;

const Tile = styled.div<{ $variant?: 'danger' | 'warning' }>`
  border-radius: 12px;
  padding: 14px 16px;
  background: ${({ theme }) => theme.colors.surfaceAlt};
  border: 1px solid ${({ theme, $variant }) => {
    if ($variant === 'danger') {
      return theme.colors.danger;
    }
    if ($variant === 'warning') {
      return theme.colors.accent;
    }
    return theme.colors.border;
  }};
`;

const Label = styled.div`
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: ${({ theme }) => theme.colors.textMuted};
`;

const Value = styled.div`
  font-size: 24px;
  font-weight: 700;
`;

export const SummaryBar: React.FC<SummaryBarProps> = ({ metrics }) => (
  <Bar>
    <Tile>
      <Label>Всего задач</Label>
      <Value>{metrics.totalTasks}</Value>
    </Tile>
    <Tile $variant="warning">
      <Label>Скоро истекают</Label>
      <Value>{metrics.dueSoonTasks}</Value>
    </Tile>
    <Tile $variant="danger">
      <Label>Просрочено</Label>
      <Value>{metrics.overdueTasks}</Value>
    </Tile>
  </Bar>
);
