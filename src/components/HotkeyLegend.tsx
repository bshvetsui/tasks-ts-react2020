import React from 'react';
import styled from 'styled-components';

interface HotkeyLegendProps {
  onClose: () => void;
}

const Backdrop = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 30;
`;

const Card = styled.div`
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 16px;
  padding: 24px;
  min-width: 320px;
`;

const List = styled.ul`
  margin: 0;
  padding-left: 18px;
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const CloseButton = styled.button`
  margin-top: 16px;
  border-radius: 10px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: transparent;
  color: ${({ theme }) => theme.colors.textPrimary};
  padding: 8px 14px;
  cursor: pointer;
`;

export const HotkeyLegend: React.FC<HotkeyLegendProps> = ({ onClose }) => (
  <Backdrop onClick={onClose}>
    <Card onClick={(event) => event.stopPropagation()}>
      <h3>Горячие клавиши</h3>
      <List>
        <li>N — создать задачу</li>
        <li>Esc — закрыть модальные окна</li>
        <li>? — открыть эту подсказку</li>
        <li>S — включить выбор задач</li>
      </List>
      <CloseButton type="button" onClick={onClose}>
        Закрыть
      </CloseButton>
    </Card>
  </Backdrop>
);
