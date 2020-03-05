import React from 'react';
import styled from 'styled-components';

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
}

const Field = styled.input`
  width: 100%;
  border-radius: 12px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.surfaceAlt};
  color: ${({ theme }) => theme.colors.textPrimary};
  padding: 12px 16px;
  font-size: 14px;
  margin-bottom: 20px;
`;

export const SearchInput: React.FC<SearchInputProps> = ({ value, onChange }) => (
  <Field
    type="search"
    value={value}
    placeholder="Поиск по заголовку или описанию"
    onChange={(event) => onChange(event.target.value)}
  />
);
