import React from 'react';
import styled from 'styled-components';

interface NotificationListProps {
  items: string[];
}

const List = styled.ul`
  margin: 0 0 16px 0;
  padding-left: 18px;
  color: ${({ theme }) => theme.colors.textMuted};
`;

export const NotificationList: React.FC<NotificationListProps> = ({ items }) => (
  <List>
    {items.map((item) => (
      <li key={item}>{item}</li>
    ))}
  </List>
);
