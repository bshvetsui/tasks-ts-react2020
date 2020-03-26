import React from 'react';
import styled from 'styled-components';

interface WatchersPanelProps {
  watchers: Array<{ name: string; count: number }>;
}

const Wrapper = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
`;

const Chip = styled.span`
  border-radius: 999px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  padding: 6px 12px;
  font-size: 12px;
`;

export const WatchersPanel: React.FC<WatchersPanelProps> = ({ watchers }) => (
  <Wrapper>
    {watchers.map((watcher) => (
      <Chip key={watcher.name}>
        {watcher.name}: {watcher.count}
      </Chip>
    ))}
  </Wrapper>
);
