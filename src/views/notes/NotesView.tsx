import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ScreenHeader from '../../components/ScreenHeader';
import { notesStyles as styles } from '../../styles/NotesStyles';
import { useNotesViewModel } from '../../viewmodels/useNotesViewModel';
import {
  Fab,
  NoteActionsMenu,
  NoteCreationModal,
  NoteSection,
  NoteShareModal,
} from './components';

export default function NotesView() {
  const {
    sections,
    actions,
    isMenuVisible,
    openMenu,
    closeMenu,
    handleAction,
    sharingNote,
    isShareModalVisible,
    closeShareModal,
    saveSharedUsers,
    createNote,
    openNote,
    isCreationModalVisible,
    cancelCreateNote,
    saveNewNote,
  } = useNotesViewModel();

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <ScreenHeader />
      <View style={styles.container}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Text style={styles.heading}>Minhas notas</Text>

          {sections.filter((section) => section.notes.length > 0).map((section, index) => (
            <NoteSection
              key={section.title}
              section={section}
              showDivider={index > 0}
              onOpenMenu={openMenu}
              onOpenNote={openNote}
            />
          ))}
        </ScrollView>

        <Fab onCreate={createNote} />
      </View>

      <NoteActionsMenu
        visible={isMenuVisible}
        actions={actions}
        onClose={closeMenu}
        onSelect={handleAction}
      />
      <NoteCreationModal
        visible={isCreationModalVisible}
        onCancel={cancelCreateNote}
        onSave={saveNewNote}
      />
      <NoteShareModal
        visible={isShareModalVisible}
        note={sharingNote}
        existingUsers={sharingNote?.sharedUsers ?? []}
        onCancel={closeShareModal}
        onSave={saveSharedUsers}
      />
    </SafeAreaView>
  );
}
