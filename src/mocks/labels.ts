import { LabelInfo } from '../types/board';

export const labels: LabelInfo[] = [
  { id: 'ux', name: 'UX', color: '#a855f7' },
  { id: 'infra', name: 'Infra', color: '#14b8a6' },
  { id: 'bug', name: 'Bug', color: '#f97316' },
  { id: 'feature', name: 'Feature', color: '#3b82f6' },
  { id: 'urgent', name: 'Urgent', color: '#ef4444' },
];

export const getLabelById = (id: string): LabelInfo | undefined => labels.find((label) => label.id === id);
