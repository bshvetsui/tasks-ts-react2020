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
          reminderAt: daysFromNow(3),
          labels: ['feature'],
          completed: false,
          blocked: false,
          commentCount: 3,
          attachments: [
            { id: 'att-analytics-brief', label: 'Brief', url: 'https://example.com/brief.pdf' },
          ],
          watchers: ['Марина', 'Олег'],
          history: [
            { id: 'h1', createdAt: new Date().toISOString(), message: 'Создано' },
          ],
          pinned: true,
        },
        {
          id: 'task-accessibility',
          title: 'Добавить подсказки клавиатуры',
          description: 'Помочь пользователям работать с доской без мыши.',
          priority: 'high',
          deadline: daysFromNow(2),
          reminderAt: daysFromNow(1),
          labels: ['ux', 'feature'],
          completed: false,
          blocked: false,
          commentCount: 1,
          attachments: [],
          watchers: ['Андрей'],
          history: [
            { id: 'h2', createdAt: new Date().toISOString(), message: 'Добавлена в backlog' },
          ],
          pinned: false,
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
          reminderAt: null,
          labels: ['infra'],
          completed: false,
          blocked: true,
          commentCount: 4,
          attachments: [
            { id: 'att-sync-spec', label: 'Spec', url: 'https://example.com/spec.docx' },
          ],
          watchers: ['Сергей'],
          history: [
            { id: 'h3', createdAt: new Date().toISOString(), message: 'Поставлена в работу' },
          ],
          pinned: false,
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
          reminderAt: null,
          labels: ['bug', 'urgent'],
          completed: false,
          blocked: false,
          commentCount: 6,
          attachments: [],
          watchers: ['QA'],
          history: [
            { id: 'h4', createdAt: new Date().toISOString(), message: 'Передано на ревью' },
          ],
          pinned: true,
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
          reminderAt: null,
          labels: ['feature'],
          completed: true,
          blocked: false,
          commentCount: 0,
          attachments: [
            { id: 'att-styles-mock', label: 'Mock', url: 'https://example.com/mock.png' },
          ],
          watchers: ['Дизайн'],
          history: [
            { id: 'h5', createdAt: new Date().toISOString(), message: 'Завершено' },
          ],
          pinned: false,
        },
      ],
    },
  ],
};
