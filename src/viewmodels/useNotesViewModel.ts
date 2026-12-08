import { useCallback, useState } from 'react';
import { router, useFocusEffect } from 'expo-router';

import { NOTE_ACTIONS, NOTE_SECTIONS } from '../config/notes';
import type { Note, NoteAction, NoteSection, NoteShare } from '../models/note';
import { notesService } from '../services/notes.service';

export function useNotesViewModel() {
  const [sections, setSections] = useState<NoteSection[]>(NOTE_SECTIONS);
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [sharingNote, setSharingNote] = useState<Note | null>(null);
  const [isCreationModalVisible, setCreationModalVisible] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      notesService.listSections().then((loadedSections) => {
        if (active) {
          setSections(loadedSections);
        }
      });

      return () => {
        active = false;
      };
    }, []),
  );

  const openMenu = (note: Note) => {
    setSelectedNote(note);
  };

  const closeMenu = () => {
    setSelectedNote(null);
  };

  const deleteSelected = async () => {
    if (selectedNote === null) {
      return;
    }

    const nextSections = await notesService.deleteNote(selectedNote.id);

    setSections(nextSections);
    setSelectedNote(null);
  };

  const handleAction = (action: NoteAction) => {
    if (action.id === 'share' && selectedNote) {
      setSharingNote(selectedNote);
      setSelectedNote(null);
      return;
    }

    if (action.id === 'delete') {
      void deleteSelected();
      return;
    }

    closeMenu();
  };

  const createNote = () => {
    setCreationModalVisible(true);
  };

  const openNote = (note: Note) => {
    router.push({
      pathname: '/notes/editor',
      params: {
        noteId: note.id,
        title: note.title,
        body: note.body ?? '',
        color: note.color,
        createdAt: note.createdAt ?? '',
      },
    });
  };

  const cancelCreateNote = () => {
    setCreationModalVisible(false);
  };

  const closeShareModal = () => {
    setSharingNote(null);
  };

  const saveSharedUsers = (sharedUsers: NoteShare[]) => {
    if (!sharingNote) {
      return;
    }

    const updatedSections = notesService.updateNoteShares(sharingNote.id, sharedUsers);
    if (updatedSections) {
      setSections(updatedSections);
      setSharingNote(null);
    }
  };

  const saveNewNote = (
    title: string,
    color: string,
    sharedUsers: NoteShare[],
    category: string,
  ) => {
    setCreationModalVisible(false);
    const createdAt = new Date().toISOString();
    const newNote: Note = {
      id: `note-${Date.now()}`,
      title,
      color,
      body: '',
      category,
      sharedWith: sharedUsers.map((user) => user.email),
      sharedUsers,
      createdAt,
    };

    setSections(notesService.createNote(newNote, category));
    router.push({
      pathname: '/notes/editor',
      params: {
        noteId: newNote.id,
        title,
        body: '',
        color,
        createdAt,
      },
    });
  };

  return {
    sections,
    actions: NOTE_ACTIONS,
    selectedNote,
    isMenuVisible: selectedNote !== null,
    sharingNote,
    isCreationModalVisible,
    isShareModalVisible: sharingNote !== null,
    openMenu,
    closeMenu,
    deleteSelected,
    handleAction,
    createNote,
    openNote,
    cancelCreateNote,
    closeShareModal,
    saveSharedUsers,
    saveNewNote,
  };
}
