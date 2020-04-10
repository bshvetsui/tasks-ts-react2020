import React from 'react';
import { Draggable } from 'react-beautiful-dnd';
import styled from 'styled-components';
import { differenceInCalendarDays, format, isPast } from 'date-fns';
import { ru } from 'date-fns/locale';
import { TaskItem, LabelInfo, PriorityFilter, Priority } from '../types/board';

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const Highlight = styled.mark`
  background: ${({ theme }) => theme.colors.accent};
  color: #0f172a;
  padding: 0 2px;
`;

interface TaskCardProps {
  task: TaskItem;
  index: number;
  labelLookup: Record<string, LabelInfo>;
  onClick: (taskId: string) => void;
  activePriority: PriorityFilter;
  onToggleComplete?: (taskId: string) => void;
  compact?: boolean;
  selectionMode?: boolean;
  selected?: boolean;
  onSelectChange?: (taskId: string) => void;
  searchQuery?: string;
  onTogglePin?: (taskId: string) => void;
  onSnoozeReminder?: (taskId: string) => void;
}

const CardShell = styled.div<{ $isDragging: boolean; $dimmed: boolean; $priority: Priority; $compact: boolean }>`
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-left: 4px solid transparent;
  border-left-color: ${({ theme, $priority }) => {
    if ($priority === 'high') {
      return theme.colors.danger;
    }
    if ($priority === 'medium') {
      return theme.colors.accent;
    }
    return theme.colors.success;
  }};
  border-radius: 8px;
  padding: ${({ $compact }) => ($compact ? '8px' : '12px')};
  margin-bottom: ${({ $compact }) => ($compact ? '8px' : '12px')};
  cursor: pointer;
  opacity: ${({ $dimmed }) => ($dimmed ? 0.5 : 1)};
  box-shadow: ${({ $isDragging }) => ($isDragging ? '0 10px 30px rgba(0,0,0,0.35)' : '0 4px 12px rgba(0,0,0,0.2)')};
  transition: transform 0.15s ease, border-color 0.2s ease;

  &:hover {
    transform: translateY(-2px);
  }
`;

const Title = styled.div<{ $completed: boolean }>`
  font-weight: 600;
  margin-bottom: 6px;
  text-decoration: ${({ $completed }) => ($completed ? 'line-through' : 'none')};
  color: ${({ $completed, theme }) => ($completed ? theme.colors.textMuted : theme.colors.textPrimary)};
`;

const Description = styled.div<{ $compact: boolean }>`
  font-size: ${({ $compact }) => ($compact ? '12px' : '13px')};
  color: ${({ theme }) => theme.colors.textMuted};
  margin-bottom: 10px;
`;

const MetaRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textMuted};
`;

const Labels = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 8px;
`;

const ChipRow = styled.div`
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
  flex-wrap: wrap;
`;

const InfoChip = styled.span`
  font-size: 11px;
  color: ${({ theme }) => theme.colors.textMuted};
  padding: 2px 6px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 6px;
`;

const BlockedChip = styled(InfoChip)`
  border-color: ${({ theme }) => theme.colors.danger};
  color: ${({ theme }) => theme.colors.danger};
`;

const LabelTag = styled.span<{ $color: string }>`
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  background-color: ${({ $color }) => $color};
  color: #0f172a;
`;

const PriorityBadge = styled.span<{ $priority: string }>`
  padding: 2px 10px;
  border-radius: 999px;
  text-transform: uppercase;
  font-size: 10px;
  letter-spacing: 0.04em;
  font-weight: 700;
  background: ${({ theme, $priority }) => {
    if ($priority === 'high') {
      return theme.colors.danger;
    }
    if ($priority === 'medium') {
      return theme.colors.accent;
    }
    return theme.colors.surfaceAlt;
  }};
  color: #000;
`;

const Deadline = styled.span<{ $overdue: boolean }>`
  font-weight: 600;
  color: ${({ theme, $overdue }) => ($overdue ? theme.colors.danger : theme.colors.textMuted)};
`;

const DeadlineGroup = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
`;

const DueSoonBadge = styled.span`
  padding: 2px 8px;
  border-radius: 8px;
  background: ${({ theme }) => theme.colors.accentMuted};
  color: #fff;
  font-size: 10px;
  font-weight: 600;
`;

const ReminderNote = styled.div`
  font-size: 11px;
  color: ${({ theme }) => theme.colors.textMuted};
  margin-top: 4px;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const ActionRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  gap: 8px;
`;

const CompleteButton = styled.button<{ $completed: boolean }>`
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  padding: 4px 10px;
  background: ${({ $completed, theme }) => ($completed ? theme.colors.success : 'transparent')};
  color: ${({ $completed }) => ($completed ? '#0f172a' : 'inherit')};
  cursor: pointer;
  font-size: 11px;
`;

const SelectionCheckbox = styled.input`
  margin: 0;
`;

const PinButton = styled.button<{ $active: boolean }>`
  border: none;
  background: transparent;
  color: ${({ $active, theme }) => ($active ? theme.colors.accent : theme.colors.textMuted)};
  cursor: pointer;
  font-size: 16px;
`;

const highlightMatch = (text: string, query?: string) => {
  if (!query?.trim()) {
    return text;
  }
  const escaped = escapeRegExp(query.trim());
  const regex = new RegExp(`(${escaped})`, 'gi');
  const lowered = query.trim().toLowerCase();
  return text.split(regex).map((part, index) => (
    part.toLowerCase() === lowered ? <Highlight key={`${part}-${index}`}>{part}</Highlight> : part
  ));
};

const TaskCardComponent: React.FC<TaskCardProps> = ({
  task,
  index,
  labelLookup,
  onClick,
  activePriority,
  onToggleComplete,
  compact = false,
  selectionMode = false,
  selected = false,
  onSelectChange,
  searchQuery,
  onTogglePin,
  onSnoozeReminder,
}) => {
  const formattedDeadline = format(new Date(task.deadline), 'd MMM', { locale: ru });
  const overdue = isPast(new Date(task.deadline));
  const dueSoon = !overdue && differenceInCalendarDays(new Date(task.deadline), new Date()) <= 2;
  const dimmed = activePriority !== 'all' && task.priority !== activePriority;
  const reminderLabel = task.reminderAt ? format(new Date(task.reminderAt), 'd MMM HH:mm', { locale: ru }) : null;
  const highlightedTitle = highlightMatch(task.title, searchQuery);
  const highlightedDescription = highlightMatch(task.description, searchQuery);
  const handleCardClick = () => {
    if (selectionMode && onSelectChange) {
      onSelectChange(task.id);
      return;
    }
    onClick(task.id);
  };

  return (
    <Draggable draggableId={task.id} index={index}>
      {(provided, snapshot) => (
        <CardShell
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          $isDragging={snapshot.isDragging}
          $dimmed={dimmed}
          $priority={task.priority}
          $compact={compact}
          onClick={handleCardClick}
        >
          <ActionRow>
            {selectionMode && (
              <SelectionCheckbox
                type="checkbox"
                checked={selected}
                onChange={() => onSelectChange?.(task.id)}
                onClick={(event) => event.stopPropagation()}
              />
            )}
            <Title $completed={task.completed}>{highlightedTitle}</Title>
            {onTogglePin && (
              <PinButton
                type="button"
                $active={task.pinned}
                onClick={(event) => {
                  event.stopPropagation();
                  onTogglePin(task.id);
                }}
              >
                {task.pinned ? '★' : '☆'}
              </PinButton>
            )}
            {onToggleComplete && (
              <CompleteButton
                type="button"
                $completed={task.completed}
                onClick={(event) => {
                  event.stopPropagation();
                  onToggleComplete(task.id);
                }}
              >
                {task.completed ? 'Готово' : 'Сделать'}
              </CompleteButton>
            )}
          </ActionRow>
          <Description $compact={compact}>{highlightedDescription}</Description>
          <ChipRow>
            {task.commentCount > 0 && <InfoChip>Комментарии: {task.commentCount}</InfoChip>}
            {task.attachments.length > 0 && <InfoChip>Файлы: {task.attachments.length}</InfoChip>}
            {task.watchers.length > 0 && <InfoChip>Наблюдают: {task.watchers.length}</InfoChip>}
            {task.blocked && <BlockedChip>Заблокировано</BlockedChip>}
          </ChipRow>
          {task.labels.length > 0 && (
            <Labels>
              {task.labels.map((labelId) => {
                const label = labelLookup[labelId];
                if (!label) {
                  return null;
                }
                return (
                  <LabelTag key={label.id} $color={label.color}>
                    {label.name}
                  </LabelTag>
                );
              })}
            </Labels>
          )}
          <MetaRow>
            <PriorityBadge $priority={task.priority}>{task.priority}</PriorityBadge>
            <DeadlineGroup>
              <Deadline $overdue={overdue}>{formattedDeadline}</Deadline>
              {dueSoon && <DueSoonBadge>Скоро</DueSoonBadge>}
            </DeadlineGroup>
          </MetaRow>
          {reminderLabel && (
            <ReminderNote>
              <span>Напомнить: {reminderLabel}</span>
              {onSnoozeReminder && (
                <SnoozeButton
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    onSnoozeReminder(task.id);
                  }}
                >
                  +1 день
                </SnoozeButton>
              )}
            </ReminderNote>
          )}
        </CardShell>
      )}
    </Draggable>
  );
};

export const TaskCard = React.memo(TaskCardComponent);
const SnoozeButton = styled.button`
  border-radius: 8px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: transparent;
  color: ${({ theme }) => theme.colors.textMuted};
  padding: 2px 6px;
  font-size: 10px;
  cursor: pointer;
`;
