import React from 'react';
import styled from 'styled-components';

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  onClear?: () => void;
}

const Wrapper = styled.div`
  display: flex;
  gap: 8px;
  margin-bottom: 20px;
`;

const Field = styled.input`
  flex: 1;
  border-radius: 12px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.surfaceAlt};
  color: ${({ theme }) => theme.colors.textPrimary};
  padding: 12px 16px;
  font-size: 14px;
`;

const ClearButton = styled.button`
  border-radius: 10px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: transparent;
  color: ${({ theme }) => theme.colors.textMuted};
  padding: 0 12px;
  cursor: pointer;
`;

export const SearchInput: React.FC<SearchInputProps> = ({ value, onChange, onClear }) => (
  <Wrapper>
    <Field
      type="search"
      value={value}
      placeholder="Поиск по заголовку или описанию"
      onChange={(event) => onChange(event.target.value)}
    />
    {onClear && (
      <ClearButton type="button" onClick={onClear}>
        Очистить
      </ClearButton>
    )}
  </Wrapper>
);
