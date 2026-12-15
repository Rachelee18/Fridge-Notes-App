import { NOTE_ACTION_ICONS, NOTE_ACTION_IDS } from './actions';
import { noteActionSchema, noteSectionSchema } from '../schemas/notes.schema';

export const NOTE_SECTIONS = noteSectionSchema.array().parse([
  { title: 'Compartilhadas', notes: [] },
  { title: 'Notas pessoais', notes: [] },
  { title: 'Rascunhos', notes: [] },
]);

const NOTE_ACTION_LABELS = ['Compartilhar', 'Add Widget', 'Deletar'] as const;

export const NOTE_ACTIONS = noteActionSchema.array().parse(
  NOTE_ACTION_IDS.map((id, index) => ({
    id,
    label: NOTE_ACTION_LABELS[index],
    icon: NOTE_ACTION_ICONS[index],
  })),
);
