import React from 'react';
import styled from 'styled-components';

interface BoardActionsProps {
  onReset: () => void;
  onExport: () => void;
  onImport: (data: string) => void;
  onArchiveDone: () => void;
}

const Wrapper = styled.div`
  display: flex;
  justify-content: flex-end;
  margin-bottom: 16px;
  gap: 8px;
`;

const Button = styled.button`
  border-radius: 10px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: transparent;
  color: ${({ theme }) => theme.colors.textMuted};
  padding: 8px 14px;
  cursor: pointer;
`;

const FileInput = styled.input`
  display: none;
`;

export const BoardActions: React.FC<BoardActionsProps> = ({ onReset, onExport, onImport, onArchiveDone }) => {
  const inputId = 'import-board-input';

  return (
    <Wrapper>
      <label htmlFor={inputId}>
        <Button as="span">Импорт JSON</Button>
      </label>
      <FileInput
        id={inputId}
        type="file"
        accept="application/json"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (!file) {
            return;
          }
          file.text().then(onImport);
          event.target.value = '';
        }}
      />
      <Button type="button" onClick={onExport}>
        Экспорт JSON
      </Button>
      <Button type="button" onClick={onArchiveDone}>
        Архивировать Done
      </Button>
      <Button type="button" onClick={onReset}>
        Сбросить прогресс
      </Button>
    </Wrapper>
  );
};
