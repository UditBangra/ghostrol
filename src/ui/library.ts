// Preset helpers shared by the popup and the Studio.

import type { Preset } from '../core/preset';
import { clonePreset } from '../core/preset';
import { builtinPresets, consoleOnlyPresetIds, isBuiltinId } from '../data/presets';
import { newPresetId, pickPreset, savePreset, type StoredState } from '../shared/storage';

export function presetMap(state: StoredState): Map<string, Preset> {
  const map = new Map<string, Preset>(builtinPresets());
  for (const preset of state.presets) map.set(preset.id, preset);
  return map;
}

export { isBuiltinId };
export { TARGET_GROUPS, type TargetGroup } from '../core/targets';

export interface PresetGroup {
  name: string;
  presets: Preset[];
}

/**
 * Remote Play offers every preset, so the list is split: the presets used there lately,
 * then the ones made for console games, then the rest, each in the order given.
 */
export function remoteChoiceGroups(
  options: readonly Preset[],
  picks: readonly string[],
): PresetGroup[] {
  const consoleIds = new Set(consoleOnlyPresetIds());
  const byId = new Map(options.map((p) => [p.id, p]));
  const used = picks.map((id) => byId.get(id)).filter((p): p is Preset => !!p);
  const rest = options.filter((p) => !picks.includes(p.id));
  return [
    { name: 'Used lately in Remote Play', presets: used },
    { name: 'Made for console games', presets: rest.filter((p) => consoleIds.has(p.id)) },
    { name: 'Other presets', presets: rest.filter((p) => !consoleIds.has(p.id)) },
  ].filter((group) => group.presets.length > 0);
}

/** Built-in presets are read-only. Editing one makes a personal copy first. */
export function copyForEditing(preset: Preset): Preset {
  const copy = clonePreset(preset);
  copy.id = newPresetId();
  copy.name = `${preset.name} (mine)`.slice(0, 48);
  copy.basedOn = preset.id;
  delete copy.updatedAt;
  return copy;
}

/**
 * Applies a change to a preset. Built-in presets are copied first, and when a game is
 * given, the copy becomes that game's preset so the change takes effect right away.
 */
export async function editPreset(
  preset: Preset,
  change: (draft: Preset) => void,
  gameKey?: string,
): Promise<Preset> {
  const draft = isBuiltinId(preset.id) ? copyForEditing(preset) : clonePreset(preset);
  change(draft);
  await savePreset(draft);
  if (gameKey && isBuiltinId(preset.id)) await pickPreset(gameKey, draft.id);
  return draft;
}

export { REASON_TEXT } from '../core/resolve';
