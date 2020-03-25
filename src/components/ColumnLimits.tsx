import React from 'react';
import styled from 'styled-components';
import { Column as ColumnType } from '../types/board';

interface ColumnLimitsProps {
  columns: ColumnType[];
  limits: Record<string, number>;
  onChange: (columnId: string, value: number) => void;
  onRename: (columnId: string, title: string) => void;
}

const Panel = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 12px;
  margin-bottom: 20px;
`;

const Card = styled.div`
  border-radius: 12px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  padding: 12px;
  background: ${({ theme }) => theme.colors.surfaceAlt};
`;

const Label = styled.label`
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 13px;
`;

const Input = styled.input`
  border-radius: 8px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.textPrimary};
  padding: 8px;
`;

export const ColumnLimits: React.FC<ColumnLimitsProps> = ({ columns, limits, onChange, onRename }) => (
  <Panel>
    {columns.map((column) => (
      <Card key={column.id}>
        <Label>
          Название
          <Input value={column.title} onChange={(event) => onRename(column.id, event.target.value)} />
        </Label>
        <Label>
          Лимит
          <Input
            type="number"
            min={1}
            value={limits[column.id] ?? ''}
            onChange={(event) => onChange(column.id, Number(event.target.value))}
          />
        </Label>
      </Card>
    ))}
  </Panel>
);
