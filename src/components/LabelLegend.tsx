import React from 'react';
import styled from 'styled-components';
import { LabelInfo } from '../types/board';

interface LabelLegendProps {
  labels: LabelInfo[];
  counts: Record<string, number>;
}

const Wrapper = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 16px;
`;

const Item = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textMuted};
`;

const Dot = styled.span<{ $color: string }>`
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: ${({ $color }) => $color};
  display: inline-block;
`;

export const LabelLegend: React.FC<LabelLegendProps> = ({ labels, counts }) => (
  <Wrapper>
    {labels.map((label) => (
      <Item key={label.id}>
        <Dot $color={label.color} />
        {label.name}: {counts[label.id] ?? 0}
      </Item>
    ))}
  </Wrapper>
);
