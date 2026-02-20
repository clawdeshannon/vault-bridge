import { readFileSync, writeFileSync, existsSync } from 'fs';
import { MAPPINGS_FILE, DEFAULT_MAPPINGS } from './config.js';

export function loadMappings() {
  if (!existsSync(MAPPINGS_FILE)) {
    return structuredClone(DEFAULT_MAPPINGS);
  }
  return JSON.parse(readFileSync(MAPPINGS_FILE, 'utf8'));
}

export function saveMappings(data) {
  writeFileSync(MAPPINGS_FILE, JSON.stringify(data, null, 2) + '\n');
}

export function findMapping(localKey) {
  const data = loadMappings();
  return data.mappings.find(m => m.localKey === localKey) || null;
}

export function addMapping(entry) {
  const data = loadMappings();
  const existing = data.mappings.findIndex(m => m.localKey === entry.localKey);
  if (existing >= 0) {
    data.mappings[existing] = { ...data.mappings[existing], ...entry };
  } else {
    data.mappings.push(entry);
  }
  saveMappings(data);
}

export function removeMapping(localKey) {
  const data = loadMappings();
  const len = data.mappings.length;
  data.mappings = data.mappings.filter(m => m.localKey !== localKey);
  saveMappings(data);
  return data.mappings.length < len;
}
