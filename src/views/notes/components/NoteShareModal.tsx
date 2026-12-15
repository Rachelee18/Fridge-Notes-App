import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, Share, Text, TextInput, View } from 'react-native';

import { colors } from '../../../config/theme';
import { createSharedNoteUrl } from '../../../lib/shared-note';
import type { Note, NotePermission, NoteShare } from '../../../models/note';
import { notesStyles as styles } from '../../../styles/NotesStyles';

type NoteShareModalProps = {
  visible: boolean;
  note: Note | null;
  existingUsers: NoteShare[];
  onCancel: () => void;
  onSave: (users: NoteShare[]) => void;
};

export default function NoteShareModal({
  visible,
  note,
  existingUsers,
  onCancel,
  onSave,
}: NoteShareModalProps) {
  const [email, setEmail] = useState('');
  const [permission, setPermission] = useState<NotePermission>('reader');
  const [sharedUsers, setSharedUsers] = useState<NoteShare[]>(existingUsers);

  useEffect(() => {
    if (visible) {
      setSharedUsers(existingUsers);
      setEmail('');
      setPermission('reader');
    }
  }, [existingUsers, visible]);

  const addUser = () => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail.includes('@') || !normalizedEmail.includes('.')) {
      Alert.alert('E-mail inválido', 'Informe um endereço de e-mail válido.');
      return;
    }
    if (sharedUsers.some((user) => user.email === normalizedEmail)) {
      Alert.alert('Usuário já adicionado', 'Esse e-mail já possui acesso à nota.');
      return;
    }

    setSharedUsers((users) => [...users, { email: normalizedEmail, permission }]);
    setEmail('');
  };

  const cancel = () => {
    setEmail('');
    onCancel();
  };

  const shareNote = async () => {
    if (!note) {
      Alert.alert('Nota não encontrada', 'Não foi possível gerar o link de compartilhamento.');
      return;
    }

    const url = createSharedNoteUrl(note);
    try {
      await Share.share({
        title: note.title,
        message: `Veja a nota "${note.title}": ${url}`,
        url,
      });
    } catch {
      Alert.alert('Não foi possível compartilhar', 'Tente novamente em instantes.');
    }
  };

  return (
    <Modal animationType="fade" transparent visible={visible} onRequestClose={cancel}>
      <View style={styles.creationBackdrop}>
        <ScrollView
          contentContainerStyle={styles.creationScrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.creationCard}>
            <Text style={styles.creationHeading}>Compartilhar nota</Text>

            <Text style={styles.creationLabel}>Link de compartilhamento</Text>
            <Text style={styles.shareLinkHint}>
              Qualquer pessoa com o link pode visualizar esta nota.
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Compartilhar link da nota"
              onPress={() => void shareNote()}
              style={({ pressed }) => [styles.shareLinkButton, pressed && styles.pressed]}
            >
              <MaterialCommunityIcons name="share-variant" size={19} color={colors.white} />
              <Text style={styles.shareLinkButtonText}>Compartilhar link</Text>
            </Pressable>

            <Text style={styles.creationLabel}>Adicionar usuário por e-mail</Text>
            <View style={styles.shareRow}>
              <TextInput
                accessibilityLabel="E-mail do usuário para compartilhar"
                autoCapitalize="none"
                keyboardType="email-address"
                onChangeText={setEmail}
                onSubmitEditing={addUser}
                placeholder="E-mail do usuário"
                placeholderTextColor={colors.placeholder}
                style={[styles.creationInput, styles.shareInput]}
                value={email}
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Adicionar acesso"
                onPress={addUser}
                style={({ pressed }) => [styles.addUserButton, pressed && styles.pressed]}
              >
                <MaterialCommunityIcons name="plus" size={22} color={colors.white} />
              </Pressable>
            </View>

            <Text style={styles.creationLabel}>Permissão</Text>
            <View style={styles.permissionOptions}>
              {([
                ['reader', 'Leitor'],
                ['editor', 'Editor'],
              ] as const).map(([value, label]) => (
                <Pressable
                  key={value}
                  accessibilityRole="button"
                  accessibilityState={{ selected: permission === value }}
                  onPress={() => setPermission(value)}
                  style={[
                    styles.permissionOption,
                    permission === value && styles.selectedPermissionOption,
                  ]}
                >
                  <Text
                    style={[
                      styles.permissionText,
                      permission === value && styles.selectedPermissionText,
                    ]}
                  >
                    {label}
                  </Text>
                </Pressable>
              ))}
            </View>

            {sharedUsers.length > 0 && (
              <View style={styles.sharedUserList}>
                {sharedUsers.map((user) => (
                  <View key={user.email} style={styles.sharedUserItem}>
                    <Text numberOfLines={1} style={styles.sharedUserText}>
                      {user.email} · {user.permission === 'reader' ? 'Leitor' : 'Editor'}
                    </Text>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Remover acesso de ${user.email}`}
                      onPress={() =>
                        setSharedUsers((users) => users.filter((item) => item.email !== user.email))
                      }
                    >
                      <MaterialCommunityIcons name="close" size={18} color={colors.navy} />
                    </Pressable>
                  </View>
                ))}
              </View>
            )}

            <View style={styles.creationActions}>
              <Pressable
                accessibilityRole="button"
                onPress={cancel}
                style={({ pressed }) => [styles.cancelCreateButton, pressed && styles.pressed]}
              >
                <Text style={styles.cancelCreateText}>Cancelar</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() => onSave(sharedUsers)}
                style={({ pressed }) => [styles.saveCreateButton, pressed && styles.pressed]}
              >
                <Text style={styles.saveCreateText}>Salvar acessos</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}
