import React from 'react';
import styled from 'styled-components';
import { LabelInfo } from '../types/board';

interface LabelFilterProps {
  labels: LabelInfo[];
  selected: string[];
  onToggle: (labelId: string) => void;
}

const Wrapper = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 24px;
`;

const Chip = styled.button<{ $active: boolean; $color: string }>`
  border-radius: 999px;
  border: 1px solid ${({ $color }) => $color};
  background: ${({ $active, $color }) => ($active ? $color : 'transparent')};
  color: ${({ $active }) => ($active ? '#0f172a' : 'inherit')};
  padding: 6px 14px;
  font-size: 12px;
  cursor: pointer;
`;

export const LabelFilter: React.FC<LabelFilterProps> = ({ labels, selected, onToggle }) => (
  <Wrapper>
    {labels.map((label) => (
      <Chip
        key={label.id}
        type="button"
        $active={selected.includes(label.id)}
        $color={label.color}
        onClick={() => onToggle(label.id)}
      >
        {label.name}
      </Chip>
    ))}
  </Wrapper>
);
