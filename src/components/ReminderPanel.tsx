import React from 'react';
import styled from 'styled-components';
import { TaskItem } from '../types/board';
import { formatDistanceToNow } from 'date-fns';
import { ru } from 'date-fns/locale';

interface ReminderPanelProps {
  tasks: TaskItem[];
  onClear: (taskId: string) => void;
}

const Wrapper = styled.div`
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 16px;
  padding: 16px;
  margin-bottom: 20px;
`;

const Item = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  font-size: 13px;
  color: ${({ theme }) => theme.colors.textPrimary};

  &:last-child {
    margin-bottom: 0;
  }
`;

const ClearButton = styled.button`
  border-radius: 8px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: transparent;
  color: ${({ theme }) => theme.colors.textMuted};
  padding: 4px 8px;
  cursor: pointer;
  font-size: 11px;
`;

export const ReminderPanel: React.FC<ReminderPanelProps> = ({ tasks, onClear }) => (
  <Wrapper>
    {tasks.map((task) => (
      <Item key={task.id}>
        <span>
          {task.title} — через {formatDistanceToNow(new Date(task.reminderAt as string), { locale: ru })}
        </span>
        <ClearButton type="button" onClick={() => onClear(task.id)}>
          Готово
        </ClearButton>
      </Item>
    ))}
  </Wrapper>
);
