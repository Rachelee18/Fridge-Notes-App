import * as Linking from 'expo-linking';

import type { Note } from '../models/note';
import { noteSchema } from '../schemas/notes.schema';

export function createSharedNoteUrl(note: Note): string {
  const parsedNote = noteSchema.parse(note);

  return Linking.createURL('/notes/shared', {
    queryParams: {
      note: JSON.stringify(parsedNote),
    },
  });
}

export function parseSharedNote(value: string | string[] | undefined): Note | null {
  const serializedNote = Array.isArray(value) ? value[0] : value;
  if (!serializedNote) {
    return null;
  }

  try {
    return noteSchema.parse(JSON.parse(serializedNote));
  } catch {
    return null;
  }
}
