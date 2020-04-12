import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ThemeProvider } from 'styled-components';
import { GlobalStyle } from './styles/global';
import { differenceInCalendarDays, isPast } from 'date-fns';
import styled from 'styled-components';
import { DragDropContext, DropResult } from 'react-beautiful-dnd';
import { HotKeys } from 'react-hotkeys';
import { useImmer } from 'use-immer';
import { v4 as uuid } from 'uuid';
import { Board } from './components/Board';
import { Toolbar, SortMode } from './components/Toolbar';
import { TaskModal } from './components/TaskModal';
import { SummaryBar } from './components/SummaryBar';
import { LabelFilter } from './components/LabelFilter';
import { SearchInput } from './components/SearchInput';
import { BoardActions } from './components/BoardActions';
import { LabelLegend } from './components/LabelLegend';
import { ColumnLimits } from './components/ColumnLimits';
import { WatchersPanel } from './components/WatchersPanel';
import { HotkeyLegend } from './components/HotkeyLegend';
import { TaskTemplates } from './components/TaskTemplates';
import { ReminderPanel } from './components/ReminderPanel';
import { BulkActionsBar } from './components/BulkActionsBar';
import { PinnedTasksPanel } from './components/PinnedTasksPanel';
import { HealthPanel } from './components/HealthPanel';
import { NotificationList } from './components/NotificationList';
import { labels } from './mocks/labels';
import { availableWatchers } from './mocks/watchers';
import { initialBoard } from './mocks/board';
import { darkTheme, sunsetTheme } from './styles/themes';
import { BoardState, TaskItem, PriorityFilter, LabelInfo, Priority } from './types/board';
import { useBoardMetrics } from './hooks/useBoardMetrics';
import { loadBoardState, resetStoredBoard, saveBoardState } from './utils/storage';

const Page = styled.main`
  max-width: 1200px;
  margin: 0 auto;
  padding: 32px 24px 80px;
`;

const Header = styled.header`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 24px;
`;

const Title = styled.h1`
  margin: 0;
`;

const TitleRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const HelpButton = styled.button`
  border-radius: 999px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: transparent;
  color: ${({ theme }) => theme.colors.textPrimary};
  width: 32px;
  height: 32px;
  cursor: pointer;
`;

const ThemeToggle = styled.button`
  border-radius: 999px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: transparent;
  color: ${({ theme }) => theme.colors.textPrimary};
  padding: 4px 10px;
  cursor: pointer;
`;

const WatcherFilterRow = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  color: ${({ theme }) => theme.colors.textMuted};
`;

const WatcherSelect = styled.select`
  border-radius: 8px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.surfaceAlt};
  color: ${({ theme }) => theme.colors.textPrimary};
  padding: 6px 10px;
`;

const Subtitle = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.textMuted};
`;

const keyMap = {
  NEW_TASK: 'n',
  CLOSE_MODAL: ['esc'],
  SHOW_HELP: ['?'],
  TOGGLE_SELECTION: ['s'],
};

const DEFAULT_LIMITS: Record<string, number> = {
  backlog: 8,
  'in-progress': 3,
  review: 4,
  done: 999,
};

const ARCHIVE_THRESHOLD_DAYS = 7;
const REMINDER_THRESHOLD_DAYS = 3;
const FILTER_STORAGE_KEY = 'tasks-board-filters';

const QUICK_TEMPLATES = [
  { id: 'bug', title: 'Баг', priority: 'high' as const, labels: ['bug', 'urgent'] },
  { id: 'feature', title: 'Новая фича', priority: 'medium' as const, labels: ['feature'] },
  { id: 'research', title: 'Исследование', priority: 'low' as const, labels: ['ux'] },
];

const createHistoryEntry = (message: string) => ({
  id: uuid(),
  createdAt: new Date().toISOString(),
  message,
});

const loadFilterState = () => {
  if (typeof window === 'undefined') {
    return null;
  }
  try {
    const raw = localStorage.getItem(FILTER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    console.warn('Не удалось загрузить фильтры', error);
    return null;
  }
};

const saveFilterState = (data: unknown) => {
  try {
    localStorage.setItem(FILTER_STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.warn('Не удалось сохранить фильтры', error);
  }
};

const findTaskById = (state: BoardState, taskId: string): TaskItem | undefined => {
  for (const column of state.columns) {
    const candidate = column.tasks.find((task) => task.id === taskId);
    if (candidate) {
      return candidate;
    }
  }
  return undefined;
};

const App: React.FC = () => {
  const [board, updateBoard] = useImmer<BoardState>(() => loadBoardState() ?? initialBoard);
  const [modalTaskId, setModalTaskId] = useState<string | null>(null);
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('all');
  const [isCreating, setIsCreating] = useState(false);
  const [draftTask, setDraftTask] = useState<TaskItem | null>(null);
  const [selectedLabels, setSelectedLabels] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [collapsedColumns, setCollapsedColumns] = useState<Record<string, boolean>>({});
  const [showCompletedOnly, setShowCompletedOnly] = useState(false);
  const [columnLimits, setColumnLimits] = useState<Record<string, number>>(DEFAULT_LIMITS);
  const [sortMode, setSortMode] = useState<SortMode>('manual');
  const [focusedColumnId, setFocusedColumnId] = useState<string | null>(null);
  const [showBlockedOnly, setShowBlockedOnly] = useState(false);
  const [showOverdueOnly, setShowOverdueOnly] = useState(false);
  const [compactMode, setCompactMode] = useState(false);
  const [showHotkeys, setShowHotkeys] = useState(false);
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedTaskIds, setSelectedTaskIds] = useState<Set<string>>(new Set());
  const [watcherFilter, setWatcherFilter] = useState<string | null>(null);
  const [withAttachmentsOnly, setWithAttachmentsOnly] = useState(false);
  const [themeName, setThemeName] = useState<'dark' | 'sunset'>('dark');
  const [notifications, setNotifications] = useState<string[]>([]);

  const labelLookup = useMemo(() => labels.reduce<Record<string, LabelInfo>>((acc, label) => {
    acc[label.id] = label;
    return acc;
  }, {}), []);

  const labelCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    board.columns.forEach((column) => {
      column.tasks.forEach((task) => {
        task.labels.forEach((labelId) => {
          counts[labelId] = (counts[labelId] ?? 0) + 1;
        });
      });
    });
    return counts;
  }, [board]);

  const watcherStats = useMemo(() => {
    const counts: Record<string, number> = {};
    board.columns.forEach((column) => {
      column.tasks.forEach((task) => {
        task.watchers.forEach((watcher) => {
          counts[watcher] = (counts[watcher] ?? 0) + 1;
        });
      });
    });
    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }, [board]);

  const reminderQueue = useMemo(() => {
    const now = new Date();
    const tasks: TaskItem[] = [];
    board.columns.forEach((column) => {
      column.tasks.forEach((task) => {
        if (task.reminderAt && !task.completed) {
          const reminderDate = new Date(task.reminderAt);
          const diff = differenceInCalendarDays(reminderDate, now);
          if (diff <= REMINDER_THRESHOLD_DAYS && diff >= 0) {
            tasks.push(task);
          }
        }
      });
    });
    return tasks.sort((a, b) => new Date(a.reminderAt as string).getTime() - new Date(b.reminderAt as string).getTime());
  }, [board]);

  const pinnedTasks = useMemo(() => {
    const list: TaskItem[] = [];
    board.columns.forEach((column) => {
      column.tasks.forEach((task) => {
        if (task.pinned) {
          list.push(task);
        }
      });
    });
    return list;
  }, [board]);

  const boardHealth = useMemo(() => {
    let blocked = 0;
    let overdue = 0;
    board.columns.forEach((column) => {
      column.tasks.forEach((task) => {
        if (task.blocked) {
          blocked += 1;
        }
        if (isPast(new Date(task.deadline)) && !task.completed) {
          overdue += 1;
        }
      });
    });
    return { blocked, overdue };
  }, [board]);

  useEffect(() => {
    const stored = loadFilterState();
    if (stored) {
      if (stored.priorityFilter) {
        setPriorityFilter(stored.priorityFilter);
      }
      if (stored.selectedLabels) {
        setSelectedLabels(stored.selectedLabels);
      }
      if (stored.searchQuery) {
        setSearchQuery(stored.searchQuery);
      }
      if (typeof stored.showCompletedOnly === 'boolean') {
        setShowCompletedOnly(stored.showCompletedOnly);
      }
      if (typeof stored.showBlockedOnly === 'boolean') {
        setShowBlockedOnly(stored.showBlockedOnly);
      }
      if (typeof stored.showOverdueOnly === 'boolean') {
        setShowOverdueOnly(stored.showOverdueOnly);
      }
      if (stored.sortMode) {
        setSortMode(stored.sortMode);
      }
      if (typeof stored.compactMode === 'boolean') {
        setCompactMode(stored.compactMode);
      }
      if (stored.watcherFilter) {
        setWatcherFilter(stored.watcherFilter);
      }
      if (typeof stored.withAttachmentsOnly === 'boolean') {
        setWithAttachmentsOnly(stored.withAttachmentsOnly);
      }
    }
  }, []);

  useEffect(() => {
    saveFilterState({
      priorityFilter,
      selectedLabels,
      searchQuery,
      showCompletedOnly,
      showBlockedOnly,
      showOverdueOnly,
      sortMode,
      compactMode,
      watcherFilter,
      withAttachmentsOnly,
    });
  }, [priorityFilter, selectedLabels, searchQuery, showCompletedOnly, showBlockedOnly, showOverdueOnly, sortMode, compactMode, watcherFilter, withAttachmentsOnly]);

  const metrics = useBoardMetrics(board);

  useEffect(() => {
    saveBoardState(board);
  }, [board]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const visibleColumns = useMemo(() => board.columns.map((column) => {
    const filteredTasks = column.tasks.filter((task) => {
      if (selectedLabels.length > 0 && !selectedLabels.every((labelId) => task.labels.includes(labelId))) {
        return false;
      }
      if (normalizedQuery && !`${task.title} ${task.description}`.toLowerCase().includes(normalizedQuery)) {
        return false;
      }
      if (showCompletedOnly && !task.completed) {
        return false;
      }
      if (showBlockedOnly && !task.blocked) {
        return false;
      }
      if (showOverdueOnly && !isPast(new Date(task.deadline))) {
        return false;
      }
      if (watcherFilter && !task.watchers.includes(watcherFilter)) {
        return false;
      }
      if (withAttachmentsOnly && task.attachments.length === 0) {
        return false;
      }
      return true;
    });

    let sortedTasks = filteredTasks;
    if (sortMode === 'deadline') {
      sortedTasks = [...filteredTasks].sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime());
    } else if (sortMode === 'priority') {
      const order: Record<string, number> = { high: 0, medium: 1, low: 2 };
      sortedTasks = [...filteredTasks].sort((a, b) => order[a.priority] - order[b.priority]);
    }

    return {
      ...column,
      tasks: sortedTasks,
    };
  }), [board, normalizedQuery, selectedLabels, showCompletedOnly, showBlockedOnly, showOverdueOnly, watcherFilter, withAttachmentsOnly, sortMode]);

  const activeTask = useMemo(() => {
    if (draftTask) {
      return draftTask;
    }
    if (!modalTaskId) {
      return null;
    }
    return findTaskById(board, modalTaskId) ?? null;
  }, [board, modalTaskId, draftTask]);

  const handleDragEnd = useCallback((result: DropResult) => {
    const { destination, source } = result;
    if (!destination) {
      return;
    }

    if (destination.droppableId === source.droppableId && destination.index === source.index) {
      return;
    }

    updateBoard((draft) => {
      // Перетаскивание между колонками сохраняем через useImmer без ручных копий
      const sourceColumn = draft.columns.find((column) => column.id === source.droppableId);
      const destinationColumn = draft.columns.find((column) => column.id === destination.droppableId);
      if (!sourceColumn || !destinationColumn) {
        return;
      }
      const [movedTask] = sourceColumn.tasks.splice(source.index, 1);
      destinationColumn.tasks.splice(destination.index, 0, movedTask);
    });
  }, [updateBoard]);

  const handleTaskClick = useCallback((taskId: string) => {
    setModalTaskId(taskId);
    setIsCreating(false);
    setDraftTask(null);
  }, []);

  const handleModalClose = useCallback(() => {
    setModalTaskId(null);
    setDraftTask(null);
    setIsCreating(false);
  }, []);

  const handlePriorityFilterChange = useCallback((value: PriorityFilter) => {
    setPriorityFilter(value);
  }, []);

  const handleLabelToggle = useCallback((labelId: string) => {
    setSelectedLabels((prev) => (prev.includes(labelId) ? prev.filter((id) => id !== labelId) : [...prev, labelId]));
  }, []);

  const handleColumnCollapseToggle = useCallback((columnId: string) => {
    setCollapsedColumns((prev) => ({ ...prev, [columnId]: !prev[columnId] }));
  }, []);

  const handleCompletedFilterToggle = useCallback(() => {
    setShowCompletedOnly((prev) => !prev);
  }, []);

  const handleBlockedFilterToggle = useCallback(() => {
    setShowBlockedOnly((prev) => !prev);
  }, []);

  const handleOverdueFilterToggle = useCallback(() => {
    setShowOverdueOnly((prev) => !prev);
  }, []);

  const handleCompactModeToggle = useCallback(() => {
    setCompactMode((prev) => !prev);
  }, []);

  const handleWatcherFilterChange = useCallback((value: string) => {
    setWatcherFilter(value === '' ? null : value);
  }, []);

  const handleAttachmentsFilterToggle = useCallback(() => {
    setWithAttachmentsOnly((prev) => !prev);
  }, []);

  const handleThemeToggle = useCallback(() => {
    setThemeName((prev) => (prev === 'dark' ? 'sunset' : 'dark'));
  }, []);

  const handleWatcherChipSelect = useCallback((name: string) => {
    setWatcherFilter(name);
  }, []);

  const pushNotification = useCallback((message: string) => {
    setNotifications((prev) => {
      const next = [message, ...prev];
      return next.slice(0, 5);
    });
  }, []);

  const handleSelectionToggle = useCallback(() => {
    setSelectionMode((prev) => !prev);
    setSelectedTaskIds(new Set());
  }, []);

  const handleTaskSelectionChange = useCallback((taskId: string) => {
    setSelectedTaskIds((prev) => {
      const next = new Set(prev);
      if (next.has(taskId)) {
        next.delete(taskId);
      } else {
        next.add(taskId);
      }
      return next;
    });
  }, []);

  const handleSortModeChange = useCallback((mode: SortMode) => {
    setSortMode(mode);
  }, []);

  const handleDuplicateTask = useCallback((original: TaskItem) => {
    updateBoard((draft) => {
      for (const column of draft.columns) {
        const index = column.tasks.findIndex((task) => task.id === original.id);
        if (index >= 0) {
          const duplicate: TaskItem = {
            ...original,
            id: uuid(),
            title: `${original.title} (копия)`,
            completed: false,
            blocked: false,
            history: [...original.history, createHistoryEntry('Создана копия')],
          };
          column.tasks.splice(index + 1, 0, duplicate);
          break;
        }
      }
    });
    pushNotification(`Скопирована задача "${original.title}"`);
  }, [pushNotification, updateBoard]);

  const handleToggleComplete = useCallback((taskId: string) => {
    updateBoard((draft) => {
      for (const column of draft.columns) {
        const task = column.tasks.find((item) => item.id === taskId);
        if (task) {
          task.completed = !task.completed;
          task.history.push(createHistoryEntry(task.completed ? 'Закрыто' : 'Возвращено в работу'));
          break;
        }
      }
    });
  }, [updateBoard]);

  const handleLimitChange = useCallback((columnId: string, value: number) => {
    if (Number.isNaN(value) || value <= 0) {
      return;
    }
    setColumnLimits((prev) => ({ ...prev, [columnId]: value }));
  }, []);

  const handleFocusColumn = useCallback((columnId: string) => {
    setFocusedColumnId((prev) => (prev === columnId ? null : columnId));
  }, []);

  const handleMoveColumn = useCallback((columnId: string, direction: 'left' | 'right') => {
    updateBoard((draft) => {
      const index = draft.columns.findIndex((column) => column.id === columnId);
      if (index === -1) {
        return;
      }
      const targetIndex = direction === 'left' ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= draft.columns.length) {
        return;
      }
      const [removed] = draft.columns.splice(index, 1);
      draft.columns.splice(targetIndex, 0, removed);
    });
  }, [updateBoard]);

  const handleExportBoard = useCallback(() => {
    const data = JSON.stringify(board, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'tasks-board.json';
    link.click();
    URL.revokeObjectURL(url);
    pushNotification('Экспортирован JSON доски');
  }, [board, pushNotification]);

  const handleImportBoard = useCallback((raw: string) => {
    try {
      const parsed = JSON.parse(raw) as BoardState;
      updateBoard(() => parsed);
      pushNotification('Импортировано состояние доски');
    } catch (error) {
      console.warn('Не удалось импортировать доску', error);
    }
  }, [pushNotification, updateBoard]);

  const handleArchiveDone = useCallback(() => {
    updateBoard((draft) => {
      const doneColumn = draft.columns.find((column) => column.id === 'done');
      if (!doneColumn) {
        return;
      }
      const before = doneColumn.tasks.length;
      doneColumn.tasks = doneColumn.tasks.filter((task) => {
        const daysGap = differenceInCalendarDays(new Date(), new Date(task.deadline));
        return daysGap <= ARCHIVE_THRESHOLD_DAYS;
      });
      const removed = before - doneColumn.tasks.length;
      if (removed > 0) {
        pushNotification(`Архивировано ${removed} задач из Done`);
      }
    });
  }, [pushNotification, updateBoard]);

  const handleRenameColumn = useCallback((columnId: string, title: string) => {
    updateBoard((draft) => {
      const column = draft.columns.find((item) => item.id === columnId);
      if (column && title.trim()) {
        column.title = title.trim();
      }
    });
  }, [updateBoard]);

  const handleCloseHotkeys = useCallback(() => {
    setShowHotkeys(false);
  }, []);

  const handleClearReminder = useCallback((taskId: string) => {
    updateBoard((draft) => {
      for (const column of draft.columns) {
        const task = column.tasks.find((item) => item.id === taskId);
        if (task) {
          task.reminderAt = null;
          task.history.push(createHistoryEntry('Напоминание закрыто'));
          pushNotification(`Напоминание снято для "${task.title}"`);
          break;
        }
      }
    });
  }, [pushNotification, updateBoard]);

  const handleSnoozeReminder = useCallback((taskId: string) => {
    updateBoard((draft) => {
      for (const column of draft.columns) {
        const task = column.tasks.find((item) => item.id === taskId);
        if (task && task.reminderAt) {
          const date = new Date(task.reminderAt);
          date.setDate(date.getDate() + 1);
          task.reminderAt = date.toISOString();
          task.history.push(createHistoryEntry('Напоминание сдвинуто'));
          pushNotification(`Напоминание перенесено: "${task.title}"`);
          break;
        }
      }
    });
  }, [pushNotification, updateBoard]);

  const handleTogglePin = useCallback((taskId: string) => {
    updateBoard((draft) => {
      for (const column of draft.columns) {
        const task = column.tasks.find((item) => item.id === taskId);
        if (task) {
          task.pinned = !task.pinned;
          task.history.push(createHistoryEntry(task.pinned ? 'Закреплено' : 'Откреплено'));
          pushNotification(task.pinned ? `Закреплена задача "${task.title}"` : `Откреплена задача "${task.title}"`);
          break;
        }
      }
    });
  }, [pushNotification, updateBoard]);

  const handleBulkComplete = useCallback(() => {
    if (selectedTaskIds.size === 0) {
      return;
    }
    updateBoard((draft) => {
      draft.columns.forEach((column) => {
        column.tasks.forEach((task) => {
          if (selectedTaskIds.has(task.id)) {
            task.completed = true;
            task.history.push(createHistoryEntry('Завершено через множественный выбор'));
          }
        });
      });
    });
    setSelectedTaskIds(new Set());
    pushNotification('Групповое завершение задач выполнено');
  }, [pushNotification, selectedTaskIds, updateBoard]);

  const handleBulkUnblock = useCallback(() => {
    if (selectedTaskIds.size === 0) {
      return;
    }
    updateBoard((draft) => {
      draft.columns.forEach((column) => {
        column.tasks.forEach((task) => {
          if (selectedTaskIds.has(task.id) && task.blocked) {
            task.blocked = false;
            task.history.push(createHistoryEntry('Разблокировано через множественный выбор'));
          }
        });
      });
    });
    setSelectedTaskIds(new Set());
    pushNotification('Блокировки сняты для выбранных задач');
  }, [pushNotification, selectedTaskIds, updateBoard]);

  const handleClearSelection = useCallback(() => {
    setSelectedTaskIds(new Set());
  }, []);

  const handleResetBoard = useCallback(() => {
    resetStoredBoard();
    updateBoard(() => initialBoard);
    setCollapsedColumns({});
    setSelectedLabels([]);
    setSearchQuery('');
    setShowCompletedOnly(false);
    setShowBlockedOnly(false);
    setShowOverdueOnly(false);
    setColumnLimits(DEFAULT_LIMITS);
    setSortMode('manual');
    setFocusedColumnId(null);
    setCompactMode(false);
    setSelectionMode(false);
    setSelectedTaskIds(new Set());
    setNotifications([]);
    setModalTaskId(null);
    setDraftTask(null);
    setIsCreating(false);
  }, [updateBoard]);

  const handleModalSave = useCallback((updatedTask: TaskItem) => {
    const historyEntry = createHistoryEntry(isCreating ? 'Добавлено в backlog' : 'Обновлено');
    updateBoard((draft) => {
      if (isCreating) {
        const targetColumn = draft.columns[0];
        targetColumn.tasks.unshift({
          ...updatedTask,
          history: [...updatedTask.history, historyEntry],
        });
      } else {
        for (const column of draft.columns) {
          const index = column.tasks.findIndex((task) => task.id === updatedTask.id);
          if (index >= 0) {
            column.tasks[index] = {
              ...updatedTask,
              history: [...updatedTask.history, historyEntry],
            };
            break;
          }
        }
      }
    });
    pushNotification(isCreating ? `Добавлена задача "${updatedTask.title}"` : `Обновлена задача "${updatedTask.title}"`);
    handleModalClose();
  }, [handleModalClose, isCreating, pushNotification, updateBoard]);

  const handleCreateTask = useCallback(() => {
    const newTask: TaskItem = {
      id: uuid(),
      title: 'Новая задача',
      description: 'Опишите задачу подробнее',
      priority: 'medium',
      deadline: new Date().toISOString(),
      reminderAt: null,
      labels: [],
      completed: false,
      blocked: false,
      commentCount: 0,
      attachments: [],
      watchers: [],
      history: [createHistoryEntry('Создано')],
      pinned: false,
    };
    setDraftTask(newTask);
    setModalTaskId(newTask.id);
    setIsCreating(true);
  }, []);

  const handleTemplateSelect = useCallback((template: { title: string; priority: Priority; labels: string[] }) => {
    const newTask: TaskItem = {
      id: uuid(),
      title: template.title,
      description: 'Заполните детали',
      priority: template.priority,
      deadline: new Date().toISOString(),
      reminderAt: null,
      labels: template.labels,
      completed: false,
      blocked: false,
      commentCount: 0,
      attachments: [],
      watchers: [],
      history: [createHistoryEntry('Создан по шаблону')],
      pinned: false,
    };
    setDraftTask(newTask);
    setModalTaskId(newTask.id);
    setIsCreating(true);
  }, []);

  const handlers = useMemo(() => ({
    NEW_TASK: () => handleCreateTask(),
    CLOSE_MODAL: () => handleModalClose(),
    SHOW_HELP: () => setShowHotkeys(true),
    TOGGLE_SELECTION: () => handleSelectionToggle(),
  }), [handleCreateTask, handleModalClose, handleSelectionToggle]);

  const activeTheme = themeName === 'dark' ? darkTheme : sunsetTheme;

  return (
    <ThemeProvider theme={activeTheme}>
      <HotKeys keyMap={keyMap} handlers={handlers} allowChanges>
        <Page>
          <GlobalStyle />
        <Header>
          <TitleRow>
            <Title>Task Board</Title>
            <div>
              <ThemeToggle type="button" onClick={handleThemeToggle}>
                Тема: {themeName === 'dark' ? 'Ночь' : 'Закат'}
              </ThemeToggle>
              <HelpButton type="button" onClick={() => setShowHotkeys(true)}>
                ?
              </HelpButton>
            </div>
          </TitleRow>
          <Subtitle>Клавиша N — создать задачу, Esc — закрыть всплывающее окно</Subtitle>
        </Header>
        <SummaryBar metrics={metrics} />
        <HealthPanel blocked={boardHealth.blocked} overdue={boardHealth.overdue} pinned={pinnedTasks.length} />
        <SearchInput value={searchQuery} onChange={setSearchQuery} onClear={() => setSearchQuery('')} />
        <LabelFilter labels={labels} selected={selectedLabels} onToggle={handleLabelToggle} />
        <LabelLegend labels={labels} counts={labelCounts} />
        {pinnedTasks.length > 0 && <PinnedTasksPanel tasks={pinnedTasks} onOpen={handleTaskClick} />}
        <WatchersPanel watchers={watcherStats} onSelect={handleWatcherChipSelect} />
        {notifications.length > 0 && <NotificationList items={notifications} />}
        <WatcherFilterRow>
          <span>Фильтр по наблюдателю:</span>
          <WatcherSelect value={watcherFilter ?? ''} onChange={(event) => handleWatcherFilterChange(event.target.value)}>
            <option value="">Все</option>
            {availableWatchers.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </WatcherSelect>
        </WatcherFilterRow>
        {reminderQueue.length > 0 && <ReminderPanel tasks={reminderQueue} onClear={handleClearReminder} />}
        {selectionMode && selectedTaskIds.size > 0 && (
          <BulkActionsBar
            count={selectedTaskIds.size}
            onComplete={handleBulkComplete}
            onUnblock={handleBulkUnblock}
            onClear={handleClearSelection}
          />
        )}
        <TaskTemplates templates={QUICK_TEMPLATES} onSelect={handleTemplateSelect} />
        <ColumnLimits columns={board.columns} limits={columnLimits} onChange={handleLimitChange} onRename={handleRenameColumn} />
        <Toolbar
          onCreateTask={handleCreateTask}
          priorityFilter={priorityFilter}
          onPriorityFilterChange={handlePriorityFilterChange}
          showCompletedOnly={showCompletedOnly}
          onToggleCompletedOnly={handleCompletedFilterToggle}
          sortMode={sortMode}
          onSortModeChange={handleSortModeChange}
          showBlockedOnly={showBlockedOnly}
          onToggleBlockedOnly={handleBlockedFilterToggle}
          showOverdueOnly={showOverdueOnly}
          onToggleOverdueOnly={handleOverdueFilterToggle}
          compactMode={compactMode}
          onToggleCompactMode={handleCompactModeToggle}
          selectionMode={selectionMode}
          onToggleSelectionMode={handleSelectionToggle}
          selectedCount={selectedTaskIds.size}
          withAttachmentsOnly={withAttachmentsOnly}
          onToggleAttachmentsOnly={handleAttachmentsFilterToggle}
        />
        <BoardActions
          onReset={handleResetBoard}
          onExport={handleExportBoard}
          onImport={handleImportBoard}
          onArchiveDone={handleArchiveDone}
        />
        <DragDropContext onDragEnd={handleDragEnd}>
          <Board
            columns={visibleColumns}
            labelLookup={labelLookup}
            onTaskClick={handleTaskClick}
            activePriority={priorityFilter}
            collapsedColumns={collapsedColumns}
            onToggleCollapse={handleColumnCollapseToggle}
            onToggleComplete={handleToggleComplete}
            limits={columnLimits}
            focusedColumnId={focusedColumnId}
            onFocusColumn={handleFocusColumn}
            compact={compactMode}
            selectionMode={selectionMode}
            selectedTaskIds={selectedTaskIds}
            onToggleSelect={handleTaskSelectionChange}
            onMoveColumn={handleMoveColumn}
            searchQuery={normalizedQuery}
            onTogglePin={handleTogglePin}
            onSnoozeReminder={handleSnoozeReminder}
          />
        </DragDropContext>
        {activeTask && (
          <TaskModal
            isOpen={Boolean(modalTaskId)}
            task={activeTask}
            labels={labels}
            onClose={handleModalClose}
            onSave={handleModalSave}
            onDuplicate={handleDuplicateTask}
          />
        )}
        {showHotkeys && <HotkeyLegend onClose={handleCloseHotkeys} />}
        </Page>
      </HotKeys>
    </ThemeProvider>
  );
};

export default App;
