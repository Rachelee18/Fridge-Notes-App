import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import { colors } from '../../../config/theme';
import type { NotePermission, NoteShare } from '../../../models/note';
import { notesStyles as styles } from '../../../styles/NotesStyles';

const NOTE_COLORS = [
  '#F8D7DA',
  '#FCE1C3',
  '#FFF0B3',
  '#DDF2C4',
  '#CDEFE7',
  '#CDEAF5',
  '#D5E2FA',
  '#E2D8F7',
  '#F2D5EB',
  '#E8E4DC',
];

type NoteCreationModalProps = {
  visible: boolean;
  onCancel: () => void;
  onSave: (title: string, color: string, sharedUsers: NoteShare[], category: string) => void;
};

const CATEGORY_OPTIONS = ['Notas pessoais', 'Rascunhos', 'Nova categoria'] as const;

export default function NoteCreationModal({
  visible,
  onCancel,
  onSave,
}: NoteCreationModalProps) {
  const [title, setTitle] = useState('');
  const [color, setColor] = useState<string>(NOTE_COLORS[0]);
  const [email, setEmail] = useState('');
  const [permission, setPermission] = useState<NotePermission>('reader');
  const [sharedUsers, setSharedUsers] = useState<NoteShare[]>([]);
  const [category, setCategory] = useState<(typeof CATEGORY_OPTIONS)[number]>('Notas pessoais');
  const [customCategory, setCustomCategory] = useState('');
  const [isCategoryMenuVisible, setCategoryMenuVisible] = useState(false);

  const resetForm = () => {
    setTitle('');
    setColor(NOTE_COLORS[0]);
    setEmail('');
    setPermission('reader');
    setSharedUsers([]);
    setCategory('Notas pessoais');
    setCustomCategory('');
    setCategoryMenuVisible(false);
  };

  const cancel = () => {
    resetForm();
    onCancel();
  };

  const addUser = () => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail.includes('@') || !normalizedEmail.includes('.')) {
      Alert.alert('E-mail inválido', 'Informe um endereço de e-mail válido.');
      return;
    }
    if (sharedUsers.some((user) => user.email === normalizedEmail)) {
      Alert.alert('Usuário já adicionado', 'Esse e-mail já está na lista de acesso.');
      return;
    }

    setSharedUsers((users) => [...users, { email: normalizedEmail, permission }]);
    setEmail('');
  };

  const save = () => {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      Alert.alert('Título obrigatório', 'Informe um título para a nota.');
      return;
    }
    const categoryName =
      category === 'Nova categoria' ? customCategory.trim() : category;
    if (!categoryName) {
      Alert.alert('Categoria obrigatória', 'Informe o nome da nova categoria.');
      return;
    }
    if (
      category === 'Nova categoria' &&
      ['Compartilhadas', 'Notas pessoais', 'Rascunhos'].includes(categoryName)
    ) {
      Alert.alert('Categoria já existente', 'Escolha outro nome para a nova categoria.');
      return;
    }
    onSave(trimmedTitle, color, sharedUsers, categoryName);
    resetForm();
  };

  return (
    <Modal animationType="fade" transparent visible={visible} onRequestClose={cancel}>
      <View style={styles.creationBackdrop}>
        <ScrollView
          contentContainerStyle={styles.creationScrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.creationCard}>
            <Text style={styles.creationHeading}>Criar nota</Text>

            <Text style={styles.creationLabel}>Categoria</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Categoria: ${category}`}
              accessibilityState={{ expanded: isCategoryMenuVisible }}
              onPress={() => setCategoryMenuVisible((visible) => !visible)}
              style={styles.categorySelect}
            >
              <Text style={styles.categorySelectText}>{category}</Text>
              <MaterialCommunityIcons
                name={isCategoryMenuVisible ? 'chevron-up' : 'chevron-down'}
                size={21}
                color={colors.navy}
              />
            </Pressable>
            {isCategoryMenuVisible && (
              <View style={styles.categoryOptions}>
                {CATEGORY_OPTIONS.map((option) => (
                  <Pressable
                    key={option}
                    accessibilityRole="button"
                    onPress={() => {
                      setCategory(option);
                      setCategoryMenuVisible(false);
                    }}
                    style={styles.categoryOption}
                  >
                    <Text style={styles.categoryOptionText}>{option}</Text>
                  </Pressable>
                ))}
              </View>
            )}
            {category === 'Nova categoria' && (
              <TextInput
                accessibilityLabel="Nome da nova categoria"
                onChangeText={setCustomCategory}
                placeholder="Nome da categoria"
                placeholderTextColor={colors.placeholder}
                style={styles.creationInput}
                value={customCategory}
                maxLength={40}
              />
            )}

            <Text style={styles.creationLabel}>Título da nota</Text>
            <TextInput
              accessibilityLabel="Título da nota"
              onChangeText={setTitle}
              placeholder="Digite o título"
              placeholderTextColor={colors.placeholder}
              style={styles.creationInput}
              value={title}
              maxLength={80}
            />

            <Text style={styles.creationLabel}>Cor da nota</Text>
            <View style={styles.colorOptions}>
              {NOTE_COLORS.map((noteColor) => (
                <Pressable
                  key={noteColor}
                  accessibilityRole="button"
                  accessibilityLabel={`Selecionar cor ${noteColor}`}
                  accessibilityState={{ selected: color === noteColor }}
                  onPress={() => setColor(noteColor)}
                  style={[
                    styles.colorOption,
                    { backgroundColor: noteColor },
                    color === noteColor && styles.selectedColorOption,
                  ]}
                >
                  {color === noteColor && (
                    <MaterialCommunityIcons name="check" size={18} color={colors.navy} />
                  )}
                </Pressable>
              ))}
            </View>

            <Text style={styles.creationLabel}>Adicionar usuários</Text>
            <Text style={styles.categoryHint}>
              Notas com usuários adicionados ficam em Compartilhadas.
            </Text>
            <View style={styles.shareRow}>
              <TextInput
                accessibilityLabel="E-mail do usuário"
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
                accessibilityLabel="Adicionar usuário"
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
                      accessibilityLabel={`Remover ${user.email}`}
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
                onPress={save}
                style={({ pressed }) => [styles.saveCreateButton, pressed && styles.pressed]}
              >
                <Text style={styles.saveCreateText}>Salvar nota</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}
