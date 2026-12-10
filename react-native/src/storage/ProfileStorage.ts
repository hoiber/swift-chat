import { ConfigProfile } from '../types/Chat.ts';
import { v4 as uuidv4 } from 'uuid';
import { storage, encryptStorage } from './StorageUtils.ts';
import {
  saveTextModel,
  getTextModel,
  saveImageModel,
  getImageModel,
  saveRegion,
  getRegion,
  saveKeys,
  getApiUrl,
  getApiKey,
  saveBedrockConfigMode,
  getBedrockConfigMode,
  saveBedrockApiKey,
  getBedrockApiKey,
  saveVoiceId,
  getVoiceId,
  saveOllamaApiURL,
  getOllamaApiUrl,
  saveOllamaApiKey,
  getOllamaApiKey,
  saveDeepSeekApiKey,
  getDeepSeekApiKey,
  saveOpenAIApiKey,
  getOpenAIApiKey,
} from './ModelStorage.ts';

// Profiles hold API keys, so the list lives in encrypted storage; only the
// active id (not a secret) is tracked in plain storage.
const profilesKey = 'profiles/configs';
const activeProfileKey = 'profiles/active';

export function getProfiles(): ConfigProfile[] {
  const raw = encryptStorage.getString(profilesKey);
  if (!raw) {
    return [];
  }
  try {
    const parsed = JSON.parse(raw) as ConfigProfile[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveProfiles(profiles: ConfigProfile[]) {
  encryptStorage.set(profilesKey, JSON.stringify(profiles));
}

// Capture the current live model + server settings into a new named profile.
export function saveCurrentAsProfile(name: string): ConfigProfile {
  const profile: ConfigProfile = {
    id: uuidv4(),
    name: name.trim() || 'Untitled profile',
    textModel: getTextModel(),
    imageModel: getImageModel(),
    region: getRegion(),
    bedrockConfigMode: getBedrockConfigMode(),
    apiUrl: getApiUrl(),
    apiKey: getApiKey(),
    bedrockApiKey: getBedrockApiKey(),
    voiceId: getVoiceId(),
    ollamaApiUrl: getOllamaApiUrl(),
    ollamaApiKey: getOllamaApiKey(),
    deepSeekApiKey: getDeepSeekApiKey(),
    openAIApiKey: getOpenAIApiKey(),
  };
  saveProfiles([...getProfiles(), profile]);
  return profile;
}

export function deleteProfile(id: string) {
  saveProfiles(getProfiles().filter(p => p.id !== id));
  if (getActiveProfileId() === id) {
    clearActiveProfile();
  }
}

export function renameProfile(id: string, name: string) {
  saveProfiles(
    getProfiles().map(p => (p.id === id ? { ...p, name: name.trim() } : p))
  );
}

// Apply a profile to the live settings so the app immediately uses it.
export function activateProfile(id: string): boolean {
  const profile = getProfiles().find(p => p.id === id);
  if (!profile) {
    return false;
  }
  saveTextModel(profile.textModel);
  saveImageModel(profile.imageModel);
  saveRegion(profile.region);
  saveBedrockConfigMode(profile.bedrockConfigMode);
  saveKeys(profile.apiUrl, profile.apiKey);
  saveBedrockApiKey(profile.bedrockApiKey);
  saveVoiceId(profile.voiceId);
  saveOllamaApiURL(profile.ollamaApiUrl);
  saveOllamaApiKey(profile.ollamaApiKey);
  saveDeepSeekApiKey(profile.deepSeekApiKey);
  saveOpenAIApiKey(profile.openAIApiKey);
  storage.set(activeProfileKey, id);
  return true;
}

export function getActiveProfileId(): string | null {
  return storage.getString(activeProfileKey) ?? null;
}

export function clearActiveProfile() {
  storage.delete(activeProfileKey);
}

// Export a profile to a shareable JSON string (id included, for round-trips).
export function exportProfile(id: string): string | null {
  const profile = getProfiles().find(p => p.id === id);
  return profile ? JSON.stringify(profile, null, 2) : null;
}

// Import a JSON profile string; the id is regenerated to avoid collisions.
export function importProfile(json: string): ConfigProfile | null {
  try {
    const parsed = JSON.parse(json) as ConfigProfile;
    if (!parsed || !parsed.name) {
      return null;
    }
    const profile: ConfigProfile = { ...parsed, id: uuidv4() };
    saveProfiles([...getProfiles(), profile]);
    return profile;
  } catch {
    return null;
  }
}
