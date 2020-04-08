import React from 'react';
import styled from 'styled-components';
import { TaskItem } from '../types/board';

interface PinnedTasksPanelProps {
  tasks: TaskItem[];
  onOpen: (taskId: string) => void;
}

const Wrapper = styled.div`
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 16px;
  padding: 12px 16px;
  margin-bottom: 16px;
`;

const Item = styled.button`
  display: flex;
  justify-content: space-between;
  width: 100%;
  border: none;
  background: transparent;
  color: ${({ theme }) => theme.colors.textPrimary};
  padding: 4px 0;
  cursor: pointer;
`;

export const PinnedTasksPanel: React.FC<PinnedTasksPanelProps> = ({ tasks, onOpen }) => (
  <Wrapper>
    {tasks.map((task) => (
      <Item key={task.id} type="button" onClick={() => onOpen(task.id)}>
        <span>{task.title}</span>
        <span>{task.priority}</span>
      </Item>
    ))}
  </Wrapper>
);
