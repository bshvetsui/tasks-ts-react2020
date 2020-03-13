import React from 'react';
import styled from 'styled-components';
import { Attachment } from '../types/board';

interface AttachmentListProps {
  items: Attachment[];
  onRemove?: (id: string) => void;
}

const List = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const Item = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  border-radius: 8px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.surfaceAlt};
`;

const Link = styled.a`
  color: ${({ theme }) => theme.colors.accent};
  text-decoration: none;
  font-size: 13px;
`;

const RemoveButton = styled.button`
  border: none;
  background: transparent;
  color: ${({ theme }) => theme.colors.textMuted};
  cursor: pointer;
  font-size: 12px;
`;

export const AttachmentList: React.FC<AttachmentListProps> = ({ items, onRemove }) => (
  <List>
    {items.map((attachment) => (
      <Item key={attachment.id}>
        <Link href={attachment.url} target="_blank" rel="noreferrer">
          {attachment.label}
        </Link>
        {onRemove && (
          <RemoveButton type="button" onClick={() => onRemove(attachment.id)}>
            Удалить
          </RemoveButton>
        )}
      </Item>
    ))}
  </List>
);
