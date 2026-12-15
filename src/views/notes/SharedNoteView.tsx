import { useLocalSearchParams } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { parseSharedNote } from '../../lib/shared-note';
import { notesStyles as styles } from '../../styles/NotesStyles';

export default function SharedNoteView() {
  const params = useLocalSearchParams<{ note?: string | string[] }>();
  const note = parseSharedNote(params.note);

  if (!note) {
    return (
      <SafeAreaView style={styles.sharedNoteSafeArea}>
        <View style={styles.sharedNoteCard}>
          <Text style={styles.sharedNoteTitle}>Link inválido</Text>
          <Text style={styles.sharedNoteBody}>
            Esta nota não pôde ser carregada. Solicite um novo link ao responsável.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.sharedNoteSafeArea, { backgroundColor: note.color }]}>
      <ScrollView contentContainerStyle={styles.sharedNoteScrollContent}>
        <View style={styles.sharedNoteCard}>
          <Text style={styles.sharedNoteLabel}>Nota compartilhada</Text>
          <Text style={styles.sharedNoteTitle}>{note.title}</Text>
          <Text style={styles.sharedNoteBody}>{note.body || 'Esta nota está vazia.'}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
