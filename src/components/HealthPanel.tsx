import React from 'react';
import styled from 'styled-components';

interface HealthPanelProps {
  blocked: number;
  pinned: number;
  overdue: number;
}

const Wrapper = styled.div`
  display: flex;
  gap: 16px;
  margin-bottom: 16px;
`;

const Card = styled.div`
  flex: 1;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 12px;
  padding: 12px;
`;

const Label = styled.div`
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textMuted};
  text-transform: uppercase;
  letter-spacing: 0.04em;
`;

const Value = styled.div`
  font-size: 22px;
  font-weight: 700;
`;

export const HealthPanel: React.FC<HealthPanelProps> = ({ blocked, pinned, overdue }) => (
  <Wrapper>
    <Card>
      <Label>Заблокировано</Label>
      <Value>{blocked}</Value>
    </Card>
    <Card>
      <Label>Закреплено</Label>
      <Value>{pinned}</Value>
    </Card>
    <Card>
      <Label>Просрочено</Label>
      <Value>{overdue}</Value>
    </Card>
  </Wrapper>
);
