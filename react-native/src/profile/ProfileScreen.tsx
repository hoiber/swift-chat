import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Alert,
  Share,
} from 'react-native';
import {
  getProfiles,
  saveCurrentAsProfile,
  activateProfile,
  deleteProfile,
  getActiveProfileId,
  exportProfile,
  importProfile,
} from '../storage/ProfileStorage.ts';
import { ConfigProfile } from '../types/Chat.ts';
import { useTheme } from '../theme';
import Clipboard from '@react-native-clipboard/clipboard';

const ProfileScreen = () => {
  const { colors } = useTheme();
  const [profiles, setProfiles] = useState<ConfigProfile[]>(getProfiles);
  const [activeId, setActiveId] = useState<string | null>(getActiveProfileId);
  const [name, setName] = useState('');
  const [importJson, setImportJson] = useState('');

  const refresh = useCallback(() => {
    setProfiles(getProfiles());
    setActiveId(getActiveProfileId());
  }, []);

  const onSaveCurrent = () => {
    if (!name.trim()) {
      Alert.alert('Name required', 'Enter a name for this profile.');
      return;
    }
    saveCurrentAsProfile(name);
    setName('');
    refresh();
  };

  const onActivate = (id: string) => {
    activateProfile(id);
    refresh();
    Alert.alert('Profile applied', 'Model and server settings updated.');
  };

  const onDelete = (id: string) => {
    deleteProfile(id);
    refresh();
  };

  const onShare = async (id: string) => {
    const json = exportProfile(id);
    if (json) {
      await Share.share({ message: json });
    }
  };

  const doImport = (json: string) => {
    const profile = importProfile(json);
    if (!profile) {
      return false;
    }
    refresh();
    setImportJson('');
    Alert.alert('Imported', `Profile "${profile.name}" added.`);
    return true;
  };

  const onImportClipboard = async () => {
    try {
      const json = await Clipboard.getString();
      if (!doImport(json)) {
        Alert.alert(
          'Import failed',
          'Clipboard does not contain a valid profile.'
        );
      }
    } catch {
      Alert.alert('Import failed', 'Could not read the clipboard.');
    }
  };

  const onImportText = () => {
    if (!importJson.trim()) {
      Alert.alert('Import failed', 'Paste a profile JSON below first.');
      return;
    }
    if (!doImport(importJson)) {
      Alert.alert('Import failed', 'The pasted text is not a valid profile.');
    }
  };

  const renderItem = ({ item }: { item: ConfigProfile }) => {
    const isActive = item.id === activeId;
    return (
      <View
        style={[
          styles.row,
          { backgroundColor: colors.background, borderColor: colors.border },
          isActive && { borderColor: colors.text },
        ]}>
        <View style={styles.rowText}>
          <Text style={[styles.name, { color: colors.text }]}>
            {item.name}
            {isActive ? '  (active)' : ''}
          </Text>
          <Text style={[styles.summary, { color: colors.text }]} numberOfLines={1}>
            {item.textModel?.modelName ?? '—'} · {item.region}
          </Text>
        </View>
        <View style={styles.actions}>
          {!isActive && (
            <TouchableOpacity onPress={() => onActivate(item.id)}>
              <Text style={[styles.action, { color: colors.text }]}>Apply</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity onPress={() => onShare(item.id)}>
            <Text style={[styles.action, { color: colors.text }]}>Share</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => onDelete(item.id)}>
            <Text style={[styles.action, { color: colors.text }]}>Delete</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.saveRow}>
        <TextInput
          style={[
            styles.input,
            { color: colors.text, borderColor: colors.border },
          ]}
          value={name}
          onChangeText={setName}
          placeholder="Profile name"
          placeholderTextColor={colors.text}
        />
        <TouchableOpacity
          style={[styles.saveButton, { borderColor: colors.border }]}
          onPress={onSaveCurrent}>
          <Text style={{ color: colors.text }}>Save current</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={[styles.importButton, { borderColor: colors.border }]}
        onPress={onImportClipboard}>
        <Text style={{ color: colors.text }}>Import from clipboard</Text>
      </TouchableOpacity>

      <TextInput
        style={[
          styles.importInput,
          { color: colors.text, borderColor: colors.border },
        ]}
        value={importJson}
        onChangeText={setImportJson}
        placeholder="Or paste profile JSON here…"
        placeholderTextColor={colors.text}
        multiline
        textAlignVertical="top"
      />
      <TouchableOpacity
        style={[styles.importButton, { borderColor: colors.border }]}
        onPress={onImportText}>
        <Text style={{ color: colors.text }}>Import pasted JSON</Text>
      </TouchableOpacity>

      <FlatList
        data={profiles}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        ListEmptyComponent={
          <Text style={[styles.empty, { color: colors.text }]}>
            No profiles yet. Configure your model and server, then save the
            current settings as a profile.
          </Text>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  saveRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  input: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
  },
  saveButton: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  importButton: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    alignItems: 'center',
    marginBottom: 16,
  },
  importInput: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    minHeight: 80,
    marginBottom: 8,
    fontSize: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  rowText: { flex: 1, marginRight: 8 },
  name: { fontSize: 16, fontWeight: '600' },
  summary: { fontSize: 13, marginTop: 2, opacity: 0.7 },
  actions: { flexDirection: 'row', gap: 12 },
  action: { fontSize: 14, fontWeight: '500' },
  empty: { marginTop: 24, textAlign: 'center', opacity: 0.7 },
});

export default ProfileScreen;
