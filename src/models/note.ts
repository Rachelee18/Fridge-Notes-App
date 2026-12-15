import type { NoteActionIcon, NoteActionId } from '../types/note';

export type NotePermission = 'reader' | 'editor';

export interface NoteShare {
  email: string;
  permission: NotePermission;
}

export interface Note {
  id: string;
  title: string;
  color: string;
  body?: string;
  category?: string;
  accent?: string;
  sharedWith?: string[];
  sharedUsers?: NoteShare[];
  createdAt?: string;
}

export interface NoteSection {
  title: string;
  notes: Note[];
}

export interface NoteAction {
  id: NoteActionId;
  label: string;
  icon: NoteActionIcon;
}
