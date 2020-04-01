import React from 'react';
import styled from 'styled-components';
import { ActivityEntry } from '../types/board';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';

interface ActivityTimelineProps {
  entries: ActivityEntry[];
}

const List = styled.ul`
  margin: 0;
  padding-left: 18px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  color: ${({ theme }) => theme.colors.textMuted};
`;

export const ActivityTimeline: React.FC<ActivityTimelineProps> = ({ entries }) => (
  <List>
    {entries.map((entry) => (
      <li key={entry.id}>
        <strong>{format(new Date(entry.createdAt), 'd MMM HH:mm', { locale: ru })}:</strong> {entry.message}
      </li>
    ))}
  </List>
);
