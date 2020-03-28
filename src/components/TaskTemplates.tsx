import React from 'react';
import styled from 'styled-components';
import { Priority } from '../types/board';

interface Template {
  id: string;
  title: string;
  priority: Priority;
  labels: string[];
}

interface TaskTemplatesProps {
  templates: Template[];
  onSelect: (template: Template) => void;
}

const Wrapper = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
`;

const Button = styled.button`
  border-radius: 10px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.surfaceAlt};
  color: ${({ theme }) => theme.colors.textPrimary};
  padding: 8px 12px;
  cursor: pointer;
  font-size: 12px;
`;

export const TaskTemplates: React.FC<TaskTemplatesProps> = ({ templates, onSelect }) => (
  <Wrapper>
    {templates.map((template) => (
      <Button type="button" key={template.id} onClick={() => onSelect(template)}>
        {template.title}
      </Button>
    ))}
  </Wrapper>
);
