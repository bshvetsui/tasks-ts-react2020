import React, { useCallback, useEffect, useState } from 'react';
import ReactModal from 'react-modal';
import DatePicker from 'react-datepicker';
import styled from 'styled-components';
import { useImmer } from 'use-immer';
import { v4 as uuid } from 'uuid';
import { TaskItem, LabelInfo, Priority } from '../types/board';
import { AttachmentList } from './AttachmentList';
import { ActivityTimeline } from './ActivityTimeline';
import { WatcherSuggestions } from './WatcherSuggestions';
import { availableWatchers } from '../mocks/watchers';
import 'react-datepicker/dist/react-datepicker.css';

interface TaskModalProps {
  isOpen: boolean;
  task: TaskItem;
  labels: LabelInfo[];
  onClose: () => void;
  onSave: (task: TaskItem) => void;
  onDuplicate: (task: TaskItem) => void;
}

const ModalContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.textPrimary};
  border-radius: 16px;
  padding: 24px;
  border: 1px solid ${({ theme }) => theme.colors.border};
`;

const Input = styled.input`
  width: 100%;
  padding: 10px;
  border-radius: 8px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.surfaceAlt};
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const Textarea = styled.textarea`
  width: 100%;
  padding: 10px;
  border-radius: 8px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.surfaceAlt};
  color: ${({ theme }) => theme.colors.textPrimary};
  min-height: 80px;
`;

const Section = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const SectionLabel = styled.span`
  font-size: 13px;
  color: ${({ theme }) => theme.colors.textMuted};
`;

const PillGroup = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

const Pill = styled.button<{ $active: boolean; $color?: string }>`
  border-radius: 999px;
  padding: 6px 12px;
  border: 1px solid ${({ theme, $active }) => ($active ? theme.colors.accent : theme.colors.border)};
  background: ${({ theme, $active, $color }) => ($active ? ($color || theme.colors.accent) : theme.colors.surfaceAlt)};
  color: ${({ $active }) => ($active ? '#0f172a' : 'inherit')};
  cursor: pointer;
  font-size: 12px;
`;

const Controls = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 12px;
`;

const ActionButton = styled.button<{ $variant?: 'primary' | 'ghost' }>`
  border-radius: 10px;
  padding: 10px 18px;
  border: ${({ theme, $variant }) => ($variant === 'ghost' ? `1px solid ${theme.colors.border}` : 'none')};
  background: ${({ theme, $variant }) => ($variant === 'ghost' ? 'transparent' : theme.colors.accent)};
  color: ${({ theme, $variant }) => ($variant === 'ghost' ? theme.colors.textPrimary : '#fff')};
  cursor: pointer;
`;

const StyledDatePicker = styled(DatePicker)`
  padding: 10px;
  border-radius: 8px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.surfaceAlt};
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const AttachmentForm = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr auto;
  gap: 8px;
  align-items: center;
`;

const SmallButton = styled.button`
  border-radius: 8px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.surfaceAlt};
  color: ${({ theme }) => theme.colors.textPrimary};
  padding: 8px 12px;
  cursor: pointer;
`;

const ToggleButton = styled.button<{ $active: boolean }>`
  border-radius: 8px;
  border: 1px solid ${({ theme, $active }) => ($active ? theme.colors.danger : theme.colors.border)};
  background: ${({ theme, $active }) => ($active ? 'rgba(248,113,113,0.15)' : 'transparent')};
  color: ${({ theme, $active }) => ($active ? theme.colors.danger : theme.colors.textPrimary)};
  padding: 8px 14px;
  cursor: pointer;
`;

export const TaskModal: React.FC<TaskModalProps> = ({ isOpen, task, labels, onClose, onSave, onDuplicate }) => {
  const [draft, updateDraft] = useImmer<TaskItem>(task);
  const [attachmentLabel, setAttachmentLabel] = useState('');
  const [attachmentUrl, setAttachmentUrl] = useState('');
  const [watchersInput, setWatchersInput] = useState(task.watchers.join(', '));

  useEffect(() => {
    updateDraft(() => task);
    setWatchersInput(task.watchers.join(', '));
  }, [task, updateDraft]);

  const handleFieldChange = useCallback((key: 'title' | 'description', value: string) => {
    updateDraft((draftState) => {
      // Локально храним изменения редактируемой задачи
      draftState[key] = value;
    });
  }, [updateDraft]);

  const handleLabelToggle = useCallback((labelId: string) => {
    updateDraft((draftState) => {
      if (draftState.labels.includes(labelId)) {
        draftState.labels = draftState.labels.filter((id) => id !== labelId);
      } else {
        draftState.labels.push(labelId);
      }
    });
  }, [updateDraft]);

  const handlePriorityChange = useCallback((priority: Priority) => {
    updateDraft((draftState) => {
      draftState.priority = priority;
    });
  }, [updateDraft]);

  const handleDeadlineChange = useCallback((date: Date | null) => {
    updateDraft((draftState) => {
      draftState.deadline = (date ?? new Date()).toISOString();
    });
  }, [updateDraft]);

  const handleReminderChange = useCallback((date: Date | null) => {
    updateDraft((draftState) => {
      draftState.reminderAt = date ? date.toISOString() : null;
    });
  }, [updateDraft]);

  const handleCommentCountChange = useCallback((value: string) => {
    const parsed = Number(value);
    updateDraft((draftState) => {
      draftState.commentCount = Number.isNaN(parsed) ? draftState.commentCount : Math.max(0, parsed);
    });
  }, [updateDraft]);

  const handleSave = useCallback(() => {
    onSave(draft);
  }, [draft, onSave]);

  const handleDuplicate = useCallback(() => {
    onDuplicate(draft);
  }, [draft, onDuplicate]);

  const handleCopyJson = useCallback(() => {
    try {
      navigator.clipboard.writeText(JSON.stringify(draft, null, 2));
    } catch (error) {
      console.warn('Не удалось скопировать задачу', error);
    }
  }, [draft]);

  const handleAttachmentAdd = useCallback(() => {
    if (!attachmentLabel.trim() || !attachmentUrl.trim()) {
      return;
    }
    updateDraft((draftState) => {
      draftState.attachments.push({ id: uuid(), label: attachmentLabel.trim(), url: attachmentUrl.trim() });
    });
    setAttachmentLabel('');
    setAttachmentUrl('');
  }, [attachmentLabel, attachmentUrl, updateDraft]);

  const handleAttachmentRemove = useCallback((attachmentId: string) => {
    updateDraft((draftState) => {
      draftState.attachments = draftState.attachments.filter((item) => item.id !== attachmentId);
    });
  }, [updateDraft]);

  const handleBlockedToggle = useCallback(() => {
    updateDraft((draftState) => {
      draftState.blocked = !draftState.blocked;
    });
  }, [updateDraft]);

  const handleWatchersChange = useCallback((value: string) => {
    setWatchersInput(value);
    updateDraft((draftState) => {
      draftState.watchers = value
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean);
    });
  }, [updateDraft]);

  const handleWatcherSelect = useCallback((name: string) => {
    updateDraft((draftState) => {
      if (!draftState.watchers.includes(name)) {
        draftState.watchers.push(name);
      }
      setWatchersInput(draftState.watchers.join(', '));
    });
  }, [updateDraft]);

  const watcherSuggestions = availableWatchers.filter((name) => !draft.watchers.includes(name));

  return (
    <ReactModal
      isOpen={isOpen}
      onRequestClose={onClose}
      style={{
        content: {
          background: 'transparent',
          border: 'none',
          inset: 'auto',
          top: '50%',
          left: '50%',
          right: 'auto',
          bottom: 'auto',
          transform: 'translate(-50%, -50%)',
          maxWidth: '520px',
          width: '90%',
        },
        overlay: {
          backgroundColor: 'rgba(15, 23, 42, 0.85)',
          zIndex: 20,
        },
      }}
    >
      <ModalContainer>
        <Section>
          <SectionLabel>Название</SectionLabel>
          <Input value={draft.title} onChange={(event) => handleFieldChange('title', event.target.value)} />
        </Section>
        <Section>
          <SectionLabel>Описание</SectionLabel>
          <Textarea value={draft.description} onChange={(event) => handleFieldChange('description', event.target.value)} />
        </Section>
        <Section>
          <SectionLabel>Комментарии</SectionLabel>
          <Input type="number" min="0" value={draft.commentCount} onChange={(event) => handleCommentCountChange(event.target.value)} />
        </Section>
        <Section>
          <SectionLabel>Дедлайн</SectionLabel>
          <StyledDatePicker selected={new Date(draft.deadline)} onChange={(date) => handleDeadlineChange(date)} />
        </Section>
        <Section>
          <SectionLabel>Напоминание</SectionLabel>
          <StyledDatePicker
            selected={draft.reminderAt ? new Date(draft.reminderAt) : null}
            onChange={(date) => handleReminderChange(date)}
            isClearable
          />
          {draft.reminderAt && (
            <SmallButton type="button" onClick={() => handleReminderChange(null)}>
              Удалить напоминание
            </SmallButton>
          )}
        </Section>
        <Section>
          <SectionLabel>Приоритет</SectionLabel>
          <PillGroup>
            {(['high', 'medium', 'low'] as Priority[]).map((priority) => (
              <Pill key={priority} type="button" $active={draft.priority === priority} onClick={() => handlePriorityChange(priority)}>
                {priority}
              </Pill>
            ))}
          </PillGroup>
        </Section>
        <Section>
          <SectionLabel>Статус блокировки</SectionLabel>
          <ToggleButton type="button" $active={draft.blocked} onClick={handleBlockedToggle}>
            {draft.blocked ? 'Снять блокировку' : 'Пометить как заблокированную'}
          </ToggleButton>
        </Section>
        <Section>
          <SectionLabel>Метки</SectionLabel>
          <PillGroup>
            {labels.map((label) => (
              <Pill
                key={label.id}
                type="button"
                $active={draft.labels.includes(label.id)}
                $color={draft.labels.includes(label.id) ? label.color : undefined}
                onClick={() => handleLabelToggle(label.id)}
              >
                {label.name}
              </Pill>
            ))}
          </PillGroup>
        </Section>
        <Section>
          <SectionLabel>Наблюдатели (через запятую)</SectionLabel>
          <Input value={watchersInput} onChange={(event) => handleWatchersChange(event.target.value)} />
          {watcherSuggestions.length > 0 && (
            <WatcherSuggestions watchers={watcherSuggestions} onSelect={handleWatcherSelect} />
          )}
        </Section>
        <Section>
          <SectionLabel>Вложения</SectionLabel>
          {draft.attachments.length > 0 && (
            <AttachmentList items={draft.attachments} onRemove={handleAttachmentRemove} />
          )}
          <AttachmentForm>
            <Input placeholder="Название" value={attachmentLabel} onChange={(event) => setAttachmentLabel(event.target.value)} />
            <Input placeholder="Ссылка" value={attachmentUrl} onChange={(event) => setAttachmentUrl(event.target.value)} />
            <SmallButton type="button" onClick={handleAttachmentAdd}>
              Добавить
            </SmallButton>
          </AttachmentForm>
        </Section>
        <Section>
          <SectionLabel>История</SectionLabel>
          <ActivityTimeline entries={draft.history} />
        </Section>
        <Controls>
          <ActionButton type="button" $variant="ghost" onClick={handleDuplicate}>
            Дублировать
          </ActionButton>
          <ActionButton type="button" $variant="ghost" onClick={handleCopyJson}>
            Скопировать JSON
          </ActionButton>
          <ActionButton type="button" $variant="ghost" onClick={onClose}>
            Отмена
          </ActionButton>
          <ActionButton type="button" onClick={handleSave}>
            Сохранить
          </ActionButton>
        </Controls>
      </ModalContainer>
    </ReactModal>
  );
};
