import React from 'react';
import styled from 'styled-components';

interface BoardActionsProps {
  onReset: () => void;
}

const Wrapper = styled.div`
  display: flex;
  justify-content: flex-end;
  margin-bottom: 16px;
`;

const ResetButton = styled.button`
  border-radius: 10px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: transparent;
  color: ${({ theme }) => theme.colors.textMuted};
  padding: 8px 14px;
  cursor: pointer;
`;

export const BoardActions: React.FC<BoardActionsProps> = ({ onReset }) => (
  <Wrapper>
    <ResetButton type="button" onClick={onReset}>
      Сбросить прогресс
    </ResetButton>
  </Wrapper>
);
