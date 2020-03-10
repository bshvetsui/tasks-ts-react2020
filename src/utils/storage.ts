import { BoardState } from '../types/board';

const STORAGE_KEY = 'tasks-board-state';

export const loadBoardState = (): BoardState | null => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }
    return JSON.parse(raw) as BoardState;
  } catch (error) {
    console.warn('Не удалось прочитать состояние доски', error);
    return null;
  }
};

export const saveBoardState = (state: BoardState): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.warn('Не удалось сохранить состояние доски', error);
  }
};

export const resetStoredBoard = () => {
  localStorage.removeItem(STORAGE_KEY);
};
