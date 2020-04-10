import React from 'react';
import styled from 'styled-components';

interface WatchersPanelProps {
  watchers: Array<{ name: string; count: number }>;
  onSelect?: (name: string) => void;
}

const Wrapper = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
`;

const Chip = styled.button`
  border-radius: 999px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  padding: 6px 12px;
  font-size: 12px;
  background: transparent;
  color: ${({ theme }) => theme.colors.textPrimary};
  cursor: pointer;
`;

export const WatchersPanel: React.FC<WatchersPanelProps> = ({ watchers, onSelect }) => (
  <Wrapper>
    {watchers.map((watcher) => (
      <Chip key={watcher.name} type="button" onClick={() => onSelect?.(watcher.name)}>
        {watcher.name}: {watcher.count}
      </Chip>
    ))}
  </Wrapper>
);
