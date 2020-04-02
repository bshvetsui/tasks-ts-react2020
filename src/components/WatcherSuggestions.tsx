import React from 'react';
import styled from 'styled-components';

interface WatcherSuggestionsProps {
  watchers: string[];
  onSelect: (name: string) => void;
}

const Wrapper = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
`;

const Chip = styled.button`
  border-radius: 999px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.surfaceAlt};
  color: ${({ theme }) => theme.colors.textPrimary};
  padding: 4px 10px;
  font-size: 11px;
  cursor: pointer;
`;

export const WatcherSuggestions: React.FC<WatcherSuggestionsProps> = ({ watchers, onSelect }) => (
  <Wrapper>
    {watchers.map((name) => (
      <Chip type="button" key={name} onClick={() => onSelect(name)}>
        {name}
      </Chip>
    ))}
  </Wrapper>
);
