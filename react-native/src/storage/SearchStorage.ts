import { storage, encryptStorage } from './StorageUtils.ts';

const keyPrefix = 'bedrock/';
const searchProviderKey = keyPrefix + 'searchProviderKey';
const tavilyApiKeyTag = keyPrefix + 'tavilyApiKeyTag';
const searxngUrlTag = keyPrefix + 'searxngUrlTag';
const searxngApiKeyTag = keyPrefix + 'searxngApiKeyTag';
const googleLoginDoneKey = keyPrefix + 'googleLoginDoneKey';

let currentSearchProvider: string | undefined;
let currentTavilyApiKey: string | undefined;
let currentSearXNGUrl: string | undefined;
let currentSearXNGApiKey: string | undefined;

export function saveSearchProvider(provider: string) {
  currentSearchProvider = provider;
  storage.set(searchProviderKey, provider);
}

export function getSearchProvider(): string {
  if (currentSearchProvider) {
    return currentSearchProvider;
  }
  currentSearchProvider = storage.getString(searchProviderKey) ?? 'disabled';
  return currentSearchProvider;
}

export function saveGoogleLoginDone() {
  storage.set(googleLoginDoneKey, true);
}

export function isGoogleLoginDone(): boolean {
  return storage.getBoolean(googleLoginDoneKey) ?? false;
}

export function saveTavilyApiKey(apiKey: string) {
  currentTavilyApiKey = apiKey;
  encryptStorage.set(tavilyApiKeyTag, apiKey);
}

export function getTavilyApiKey(): string {
  if (currentTavilyApiKey) {
    return currentTavilyApiKey;
  } else {
    currentTavilyApiKey = encryptStorage.getString(tavilyApiKeyTag) ?? '';
    return currentTavilyApiKey;
  }
}

export function saveSearXNGUrl(url: string) {
  currentSearXNGUrl = url;
  storage.set(searxngUrlTag, url);
}

export function getSearXNGUrl(): string {
  if (currentSearXNGUrl !== undefined) {
    return currentSearXNGUrl;
  }
  currentSearXNGUrl = storage.getString(searxngUrlTag) ?? '';
  return currentSearXNGUrl;
}

export function saveSearXNGApiKey(apiKey: string) {
  currentSearXNGApiKey = apiKey;
  encryptStorage.set(searxngApiKeyTag, apiKey);
}

export function getSearXNGApiKey(): string {
  if (currentSearXNGApiKey) {
    return currentSearXNGApiKey;
  } else {
    currentSearXNGApiKey = encryptStorage.getString(searxngApiKeyTag) ?? '';
    return currentSearXNGApiKey;
  }
}
