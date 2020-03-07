import { BoardState } from '../types/board';

const daysFromNow = (days: number) => new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();

export const initialBoard: BoardState = {
  columns: [
    {
      id: 'backlog',
      title: 'Backlog',
      tasks: [
        {
          id: 'task-analytics',
          title: 'Проработать воронку задач',
          description: 'Набросать события и базовую схему аналитики по колонкам.',
          priority: 'medium',
          deadline: daysFromNow(5),
          labels: ['feature'],
          completed: false,
        },
        {
          id: 'task-accessibility',
          title: 'Добавить подсказки клавиатуры',
          description: 'Помочь пользователям работать с доской без мыши.',
          priority: 'high',
          deadline: daysFromNow(2),
          labels: ['ux', 'feature'],
          completed: false,
        },
      ],
    },
    {
      id: 'in-progress',
      title: 'In Progress',
      tasks: [
        {
          id: 'task-priority-sync',
          title: 'Уточнить правила приоритета',
          description: 'Согласовать с командой старые и новые метки.',
          priority: 'medium',
          deadline: daysFromNow(-1),
          labels: ['infra'],
          completed: false,
        },
      ],
    },
    {
      id: 'review',
      title: 'Review',
      tasks: [
        {
          id: 'task-dnd-tests',
          title: 'Проверить кросс-браузерность DnD',
          description: 'Убедиться, что переносы работают без лагов.',
          priority: 'high',
          deadline: daysFromNow(-5),
          labels: ['bug', 'urgent'],
          completed: false,
        },
      ],
    },
    {
      id: 'done',
      title: 'Done',
      tasks: [
        {
          id: 'task-styles',
          title: 'Причесать цветовую схему',
          description: 'Собрать единую цветовую палитру.',
          priority: 'low',
          deadline: new Date().toISOString(),
          labels: ['feature'],
          completed: true,
        },
      ],
    },
  ],
};
