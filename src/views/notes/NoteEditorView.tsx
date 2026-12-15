import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '../../config/theme';
import type { Note, NoteShare } from '../../models/note';
import { notesService } from '../../services/notes.service';
import { noteEditorStyles as styles } from '../../styles/NoteEditorStyles';
import { NoteShareModal } from './components';

function getSingleParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default function NoteEditorView() {
  const params = useLocalSearchParams<{
    noteId?: string | string[];
    title?: string | string[];
    body?: string | string[];
    color?: string | string[];
    createdAt?: string | string[];
  }>();
  const noteId = getSingleParam(params.noteId);
  const [title, setTitle] = useState(getSingleParam(params.title) ?? '');
  const [body, setBody] = useState(getSingleParam(params.body) ?? '');
  const [sharedUsers, setSharedUsers] = useState<NoteShare[]>([]);
  const [sharingNote, setSharingNote] = useState<Note | null>(null);
  const [isShareModalVisible, setShareModalVisible] = useState(false);
  const color = getSingleParam(params.color) ?? colors.white;
  const createdAt = getSingleParam(params.createdAt);
  const formattedDate = createdAt
    ? `${new Date(createdAt).toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      })} às ${new Date(createdAt).toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit',
      })}`
    : '';

  const saveCurrentNote = (): boolean => {
    if (!noteId) {
      return true;
    }

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      Alert.alert('Título obrigatório', 'A nota precisa ter um título.');
      return false;
    }

    const updatedSections = notesService.updateNote(noteId, { title: trimmedTitle, body });
    if (!updatedSections) {
      Alert.alert('Nota não encontrada', 'Não foi possível salvar as alterações desta nota.');
      return false;
    }

    return true;
  };

  const finishEditing = () => {
    if (saveCurrentNote()) {
      router.back();
    }
  };

  const openSharing = () => {
    if (!saveCurrentNote() || !noteId) {
      return;
    }

    const note = notesService.getNote(noteId);
    if (!note) {
      Alert.alert('Nota não encontrada', 'Não foi possível carregar os acessos desta nota.');
      return;
    }

    setSharedUsers(note.sharedUsers ?? []);
    setSharingNote(note);
    setShareModalVisible(true);
  };

  const saveSharedUsers = (users: NoteShare[]) => {
    if (!noteId) {
      return;
    }

    const updatedSections = notesService.updateNoteShares(noteId, users);
    if (!updatedSections) {
      Alert.alert('Nota não encontrada', 'Não foi possível atualizar os acessos desta nota.');
      return;
    }

    setSharedUsers(users);
    setSharingNote((currentNote) =>
      currentNote ? { ...currentNote, sharedUsers: users, sharedWith: users.map((user) => user.email) } : null,
    );
    setShareModalVisible(false);
  };

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: color }]}
      edges={['top', 'left', 'right']}
    >
      <View style={[styles.toolbar, { backgroundColor: color }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Voltar para notas"
          hitSlop={10}
          onPress={finishEditing}
          style={({ pressed }) => [styles.toolbarButton, pressed && styles.pressed]}
        >
          <MaterialCommunityIcons name="arrow-left" size={22} color={colors.navy} />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Compartilhar nota"
          hitSlop={10}
          onPress={openSharing}
          style={({ pressed }) => [styles.toolbarButton, pressed && styles.pressed]}
        >
          <MaterialCommunityIcons name="share-variant" size={22} color={colors.navy} />
        </Pressable>
      </View>
      <View style={styles.content}>
        <TextInput
          accessibilityLabel="Título"
          onChangeText={setTitle}
          placeholder="Título"
          placeholderTextColor={colors.editorPlaceholder}
          style={styles.title}
          value={title}
        />
        {formattedDate ? (
          <Text style={styles.createdAt}>{formattedDate}</Text>
        ) : null}
        <TextInput
          accessibilityLabel="Conteúdo da nota"
          multiline
          onChangeText={setBody}
          placeholder="Comece a escrever"
          placeholderTextColor={colors.editorPlaceholder}
          style={styles.body}
          textAlignVertical="top"
          value={body}
        />
      </View>
      <NoteShareModal
        visible={isShareModalVisible}
        note={sharingNote}
        existingUsers={sharedUsers}
        onCancel={() => setShareModalVisible(false)}
        onSave={saveSharedUsers}
      />
    </SafeAreaView>
  );
}
