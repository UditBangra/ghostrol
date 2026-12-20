import { useMemo } from 'preact/hooks';
import type { Preset } from '../core/preset';
import { candidatePresets, remotePlayGame, REMOTE_PLAY_KEY } from '../core/resolve';
import { consoleOnlyPresetIds } from '../data/presets';
import { BRAND } from '../shared/brand';
import { pickPreset, type StoredState } from '../shared/storage';
import { Keycap } from '../ui/components';
import { useLayoutMap } from '../ui/hooks';
import { presetMap, remoteChoiceGroups } from '../ui/library';

interface ConsoleGame {
  name: string;
  presets: Preset[];
}

/** Console presets grouped by game, so GTA 6 on foot and driving share one row. */
function consoleGames(presets: Map<string, Preset>): ConsoleGame[] {
  const games = new Map<string, ConsoleGame>();
  for (const id of consoleOnlyPresetIds()) {
    const preset = presets.get(id);
    if (!preset) continue;
    const name = preset.name.replace(/ \(.+\)$/, '');
    const game = games.get(name) ?? { name, presets: [] };
    game.presets.push(preset);
    games.set(name, game);
  }
  return [...games.values()];
}

/** "On foot" for the main preset of a game that also has a driving one. */
function presetLabel(preset: Preset, game: ConsoleGame): string {
  const variant = /\((.+)\)$/.exec(preset.name)?.[1];
  if (variant) return variant[0]!.toUpperCase() + variant.slice(1);
  return game.presets.length > 1 ? 'On foot' : 'Use';
}

export function RemotePlayView({ state }: { state: StoredState }) {
  const layout = useLayoutMap();
  const presets = useMemo(() => presetMap(state), [state]);
  const games = useMemo(() => consoleGames(presets), [presets]);
  const game = remotePlayGame();
  const ctx = {
    presets,
    assignments: state.assignments,
    defaultPresetId: state.settings.defaultPresetId,
    autoDetect: state.settings.autoDetect,
    remotePicks: state.remotePicks,
  };
  const options = candidatePresets(game, ctx, state.presets);
  const assigned = state.assignments[REMOTE_PLAY_KEY];
  const fallback = presets.get(state.settings.defaultPresetId)?.name ?? 'default';
  const cap = (code: string) => <Keycap code={code} layout={layout} small />;

  return (
    <div class="remote">
      <header class="view-head">
        <h1 class="wide">Remote Play</h1>
        <p class="dim">
          Play the games on your own Xbox in Chrome with your keyboard and mouse, including games
          that are not on Xbox Cloud Gaming, like GTA 6.
        </p>
      </header>

      <ol class="steps">
        <li>
          <Keycap code="Digit1" layout={layout} />
          <h2>Turn on remote features</h2>
          <p class="dim">
            On your Xbox, open Settings, then Devices &amp; connections, then Remote features, and
            select Enable remote features.
          </p>
        </li>
        <li>
          <Keycap code="Digit2" layout={layout} />
          <h2>Let it wake up</h2>
          <p class="dim">
            Set the console's power option to Sleep, so Chrome can start it when it is off.
          </p>
        </li>
        <li>
          <Keycap code="Digit3" layout={layout} />
          <h2>Start it in Chrome</h2>
          <p class="dim">
            Open{' '}
            <a href={BRAND.remotePlayUrl} target="_blank" rel="noreferrer">
              play.xbox.com/remoteplay
            </a>
            , sign in with the account on your Xbox and pick your console. {BRAND.name} turns on
            when the stream starts.
          </p>
        </li>
      </ol>

      <section class="panel remote-pick">
        <h2>Preset for Remote Play</h2>
        <p class="dim">
          Remote Play does not say which game is running, so pick the preset for the game you are
          about to play. The ones you use stay at the top.
        </p>
        <select
          class="select"
          aria-label="Preset for Remote Play"
          value={assigned ?? ''}
          onChange={(e) => {
            const value = (e.target as HTMLSelectElement).value;
            void pickPreset(REMOTE_PLAY_KEY, value || null);
          }}
        >
          <option value="">Your default ({fallback})</option>
          {remoteChoiceGroups(options, state.remotePicks).map((group) => (
            <optgroup key={group.name} label={group.name}>
              {group.presets.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </section>

      <section>
        <h2>Made for console games</h2>
        <p class="dim section-lede">
          Tuned presets for games you can only play from your own Xbox.
        </p>
        <ul class="console-games">
          {games.map((g) => (
            <li key={g.name}>
              <span class="console-name">{g.name}</span>
              <div class="console-actions">
                {g.presets.map((p) => {
                  const inUse = assigned === p.id;
                  return (
                    <button
                      key={p.id}
                      class={`btn small${inUse ? ' primary' : ''}`}
                      aria-pressed={inUse}
                      aria-label={`Use ${p.name} for Remote Play`}
                      onClick={() => void pickPreset(REMOTE_PLAY_KEY, inUse ? null : p.id)}
                    >
                      {presetLabel(p, g)}
                    </button>
                  );
                })}
                <a class="console-keys" href={`#presets/${encodeURIComponent(g.presets[0]!.id)}`}>
                  See keys
                </a>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section class="facts">
        <div>
          <p>
            {cap('AltLeft')} {cap('KeyC')} shows every key over the game and lets you change the
            preset there.
          </p>
          <p>
            {cap('AltLeft')} {cap('Period')} switches to the next preset. The one you play with is
            remembered for next time.
          </p>
        </div>
        <div>
          <p>
            Remote Play needs your own Xbox Series X|S or Xbox One, at home and online. How smooth
            it feels depends on the internet at both ends.
          </p>
          <p class="faint">
            {BRAND.name} adds nothing to the stream and sends nothing anywhere. It only presents a
            controller to the page.
          </p>
        </div>
      </section>
    </div>
  );
}
