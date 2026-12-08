import { Pressable, Text, View } from 'react-native';

import IconButton from '../../../components/ui/IconButton';
import { colors } from '../../../config/theme';
import { notesStyles } from '../../../styles/NotesStyles';
import type { Note } from '../../../models/note';

type NoteCardProps = {
  note: Note;
  onOpenMenu: (note: Note) => void;
  onOpenNote: (note: Note) => void;
};

export default function NoteCard({ note, onOpenMenu, onOpenNote }: NoteCardProps) {
  return (
    <View style={[notesStyles.card, { backgroundColor: note.color }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Abrir nota ${note.title}`}
        onPress={() => onOpenNote(note)}
        style={notesStyles.cardContent}
      >
        <Text numberOfLines={1} style={notesStyles.cardTitle}>
          {note.title}
        </Text>
        {note.sharedUsers && note.sharedUsers.length > 0 && (
          <View style={notesStyles.sharedAvatars}>
            {note.sharedUsers.slice(0, 3).map((user, index) => (
              <View
                key={user.email}
                style={[
                  notesStyles.avatar,
                  index > 0 && notesStyles.avatarOverlap,
                  { backgroundColor: colors.avatar },
                ]}
              >
                <Text style={notesStyles.avatarText}>{user.email.slice(0, 1).toUpperCase()}</Text>
              </View>
            ))}
          </View>
        )}
      </Pressable>
      <IconButton
        icon="dots-vertical"
        accessibilityLabel={`Opções para ${note.title}`}
        onPress={() => onOpenMenu(note)}
        style={notesStyles.moreButton}
      />
    </View>
  );
}
