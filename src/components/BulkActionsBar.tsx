import React from 'react';
import styled from 'styled-components';

interface BulkActionsBarProps {
  count: number;
  onComplete: () => void;
  onUnblock: () => void;
  onClear: () => void;
}

const Wrapper = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border: 1px dashed ${({ theme }) => theme.colors.border};
  border-radius: 12px;
  margin-bottom: 16px;
`;

const Button = styled.button`
  border-radius: 8px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.surfaceAlt};
  color: ${({ theme }) => theme.colors.textPrimary};
  padding: 6px 12px;
  cursor: pointer;
  font-size: 12px;
`;

export const BulkActionsBar: React.FC<BulkActionsBarProps> = ({ count, onComplete, onUnblock, onClear }) => (
  <Wrapper>
    <span>Выбрано: {count}</span>
    <Button type="button" onClick={onComplete}>
      Завершить
    </Button>
    <Button type="button" onClick={onUnblock}>
      Снять блокировку
    </Button>
    <Button type="button" onClick={onClear}>
      Очистить выбор
    </Button>
  </Wrapper>
);
