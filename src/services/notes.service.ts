import { MOCK_DELAY_MS } from '../config/api';
import { NOTE_SECTIONS } from '../config/notes';
import type { Note, NoteSection } from '../models/note';
import { noteSchema, noteSectionSchema } from '../schemas/notes.schema';

function wait(milliseconds: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });
}

class NotesService {
  private sections = noteSectionSchema.array().parse(NOTE_SECTIONS);

  private getSnapshot(): NoteSection[] {
    return noteSectionSchema.array().parse(this.sections);
  }

  async listSections(): Promise<NoteSection[]> {
    await wait(MOCK_DELAY_MS.notes);

    return this.getSnapshot();
  }

  async deleteNote(id: string): Promise<NoteSection[]> {
    await wait(MOCK_DELAY_MS.notes / 3);

    this.sections = this.sections.map((section) => ({
      ...section,
      notes: section.notes.filter((note) => note.id !== id),
    }));
    return this.getSnapshot();
  }

  createNote(note: Note, category: string): NoteSection[] {
    const parsedNote = noteSchema.parse(note);
    const sectionTitle = parsedNote.sharedUsers?.length ? 'Compartilhadas' : category;
    const existingSection = this.sections.some((section) => section.title === sectionTitle);

    this.sections = existingSection
      ? this.sections.map((section) =>
          section.title === sectionTitle
            ? { ...section, notes: [parsedNote, ...section.notes] }
            : section,
        )
      : [...this.sections, { title: sectionTitle, notes: [parsedNote] }];

    return this.getSnapshot();
  }

  getNote(id: string): Note | null {
    const note = this.sections.flatMap((section) => section.notes).find((item) => item.id === id);
    return note ? noteSchema.parse(note) : null;
  }

  updateNoteShares(id: string, sharedUsers: Note['sharedUsers']): NoteSection[] | null {
    const currentNote = this.getNote(id);
    if (!currentNote) {
      return null;
    }

    const updatedNote = noteSchema.parse({
      ...currentNote,
      sharedUsers,
      sharedWith: sharedUsers?.map((user) => user.email) ?? [],
    });
    const sectionTitle = sharedUsers?.length
      ? 'Compartilhadas'
      : currentNote.category ?? 'Notas pessoais';
    const remainingSections = this.sections.map((section) => ({
      ...section,
      notes: section.notes.filter((note) => note.id !== id),
    }));
    const targetSection = remainingSections.find((section) => section.title === sectionTitle);

    this.sections = targetSection
      ? remainingSections.map((section) =>
          section.title === sectionTitle
            ? { ...section, notes: [updatedNote, ...section.notes] }
            : section,
        )
      : [...remainingSections, { title: sectionTitle, notes: [updatedNote] }];

    return this.getSnapshot();
  }

  updateNote(id: string, updates: Pick<Note, 'title' | 'body'>): NoteSection[] | null {
    let found = false;
    const updatedSections = this.sections.map((section) => ({
      ...section,
      notes: section.notes.map((note) => {
        if (note.id !== id) {
          return note;
        }

        found = true;
        return noteSchema.parse({ ...note, ...updates });
      }),
    }));

    if (!found) {
      return null;
    }

    this.sections = noteSectionSchema.array().parse(updatedSections);
    return this.getSnapshot();
  }
}

export const notesService = new NotesService();
