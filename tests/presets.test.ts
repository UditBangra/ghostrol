import { describe, expect, it } from 'vitest';
import { isInputCode, RESERVED_CODES } from '../src/core/inputs';
import {
  DEFAULT_ANALOG,
  DEFAULT_MOUSE,
  fromPresetFile,
  LIMITS,
  mouseDirections,
  onlyOn,
  sanitizePreset,
  sharedWith,
  toPresetFile,
  usesMouse,
} from '../src/core/preset';
import {
  candidatePresets,
  MAX_REMOTE_PICKS,
  REMOTE_PLAY_KEY,
  resolvePreset,
  sanitizeRemotePicks,
  withRemotePick,
  type GameInfo,
} from '../src/core/resolve';
import { normalizeTitle } from '../src/core/titles';
import { ARCHETYPE_IDS } from '../src/data/archetypes';
import { allGames, archetypeForGenres, gameById } from '../src/data/catalog';
import { GAMES } from '../src/data/games';
import { consoleOnlyPresetIds } from '../src/data/presets';
import { builtinPresets, describeGame } from '../src/data/library';

describe('built-in presets', () => {
  const presets = [...builtinPresets().values()];

  it('includes every genre layout', () => {
    for (const id of ARCHETYPE_IDS) expect(builtinPresets().has(`layout:${id}`)).toBe(true);
  });

  it('survive validation unchanged', () => {
    for (const preset of presets) expect(sanitizePreset(preset)).toEqual(preset);
  });

  it('never bind a reserved key', () => {
    for (const preset of presets) {
      for (const codes of Object.values(preset.bindings)) {
        for (const code of codes ?? []) {
          expect(RESERVED_CODES.has(code), `${preset.id} binds ${code}`).toBe(false);
          expect(isInputCode(code), `${preset.id} has bad code ${code}`).toBe(true);
        }
      }
    }
  });

  it('match at least one game in the cloud catalog', () => {
    const catalogKeys = new Set(allGames().map((g) => normalizeTitle(g.title)));
    for (const spec of GAMES) {
      if (spec.consoleOnly) continue;
      const matched = spec.titles.some((t) => catalogKeys.has(normalizeTitle(t)));
      expect(matched, `${spec.name} matches no catalog title`).toBe(true);
    }
  });

  it('label only targets they bind', () => {
    for (const preset of presets) {
      for (const target of Object.keys(preset.labels)) {
        expect(
          preset.bindings[target as keyof typeof preset.bindings],
          `${preset.id} labels unbound ${target}`,
        ).toBeTruthy();
      }
    }
  });
});

describe('preset files', () => {
  it('round-trip through the share format', () => {
    const preset = builtinPresets().get('game:forza-horizon')!;
    expect(fromPresetFile(JSON.parse(JSON.stringify(toPresetFile(preset))))).toEqual(preset);
  });

  it('reject junk and clean bad values', () => {
    expect(sanitizePreset(null)).toBeNull();
    expect(sanitizePreset({ name: 'No id' })).toBeNull();
    const cleaned = sanitizePreset({
      id: 'user:x',
      name: '  Mine  ',
      bindings: { a: ['Space', 'Escape', 42, 'Space'], nonsense: ['KeyA'] },
      mouse: { sensitivity: 900, target: 'sideways' },
      toggles: ['a', 'lsUp'],
    })!;
    expect(cleaned.name).toBe('Mine');
    expect(cleaned.bindings).toEqual({ a: ['Space'] });
    expect(cleaned.mouse.sensitivity).toBe(100);
    expect(cleaned.mouse.target).toBe('right');
    expect(cleaned.toggles).toEqual(['a']);
  });

  it('give saved presets from before combo keys the default delay, within limits', () => {
    const old = sanitizePreset({ id: 'user:old', name: 'Old', analog: { stickRampMs: 100 } })!;
    expect(old.analog.comboDelayMs).toBe(DEFAULT_ANALOG.comboDelayMs);
    const wild = sanitizePreset({ id: 'user:w', name: 'W', analog: { comboDelayMs: 5000 } })!;
    expect(wild.analog.comboDelayMs).toBe(LIMITS.comboDelayMs[1]);
  });
});

describe('keys on more than one control', () => {
  it('lists the other controls a key presses, in list order', () => {
    const bindings = { lsUp: ['KeyW'], ls: ['KeyQ'], lsLeft: ['KeyA', 'KeyQ'], a: ['KeyQ'] };
    expect(sharedWith(bindings, 'KeyQ', 'lsLeft')).toEqual(['a', 'ls']);
    expect(sharedWith(bindings, 'KeyW', 'lsUp')).toEqual([]);
    expect(sharedWith(bindings, 'KeyZ', 'a')).toEqual([]);
  });

  it('finds what the fighting layout already uses for a QWE and Space setup', () => {
    const fighting = builtinPresets().get('layout:fighting')!;
    // W on down still presses up, and Q and E still click the sticks.
    expect(sharedWith(fighting.bindings, 'KeyW', 'lsDown')).toEqual(['lsUp']);
    expect(sharedWith(fighting.bindings, 'KeyQ', 'lsLeft')).toEqual(['ls']);
    expect(sharedWith(fighting.bindings, 'KeyE', 'lsRight')).toEqual(['rs']);
  });

  it('moves a key to one control and drops controls left with no keys', () => {
    const bindings = { lsUp: ['KeyW'], lsDown: ['KeyS', 'KeyW'], a: ['KeyW', 'Space'] };
    const moved = onlyOn(bindings, 'KeyW', 'lsDown');
    expect(moved).toEqual({ lsDown: ['KeyS', 'KeyW'], a: ['Space'] });
    // The bindings passed in are not changed.
    expect(bindings.lsUp).toEqual(['KeyW']);
  });
});

describe('game detection and resolution', () => {
  const presets = builtinPresets();
  const ctx = { presets, assignments: {}, defaultPresetId: 'layout:action', autoDetect: true };

  it('identifies Forza Horizon 6 from its URL and picks the tuned preset', () => {
    const game = describeGame({
      kind: 'stream',
      productId: '9N431PX143P8',
      slug: 'forza-horizon-6-standard-edition',
    });
    expect(game?.title).toMatch(/Forza Horizon 6/);
    expect(resolvePreset(game, ctx)).toMatchObject({
      reason: 'tuned',
      preset: { id: 'game:forza-horizon' },
    });
  });

  it('picks the UFC 5 and Genshin Impact presets, editions included', () => {
    for (const [productId, id] of [
      ['9NH8K4B707H0', 'game:ufc-5'],
      ['9NXTCLM90W7V', 'game:ufc-5'],
      ['9PB7MT0VTQCF', 'game:ufc-5'],
      ['9N7TFFRRZCC9', 'game:genshin-impact'],
    ]) {
      const game = describeGame({ kind: 'stream', productId });
      expect(resolvePreset(game, ctx)).toMatchObject({ reason: 'tuned', preset: { id } });
    }
  });

  it('gives UFC 5 the right stick and its two-button moves', () => {
    const ufc = presets.get('game:ufc-5')!;
    const on = (code: string) =>
      Object.entries(ufc.bindings)
        .filter(([, codes]) => codes?.includes(code))
        .map(([target]) => target)
        .sort();
    expect(on('ArrowUp')).toEqual(['rsUp']);
    expect(on('KeyU')).toEqual(['a', 'x']);
    expect(on('KeyO')).toEqual(['b', 'y']);
    expect(on('ControlLeft')).toEqual(['lt', 'rt']);
    expect(usesMouse(ufc)).toBe(false);
  });

  it('switches Genshin Impact characters with 1 to 5', () => {
    const genshin = presets.get('game:genshin-impact')!;
    expect(genshin.bindings.dpadUp).toContain('Digit1');
    expect(genshin.bindings.dpadRight).toContain('Digit2');
    expect(genshin.bindings.dpadLeft).toContain('Digit3');
    expect(genshin.bindings.dpadDown).toContain('Digit4');
    expect(genshin.bindings.lb).toContain('Digit5');
    expect(genshin.bindings.y).toContain('Digit5');
    expect(usesMouse(genshin)).toBe(true);
  });

  it('falls back to the URL slug for games missing from the catalog', () => {
    const game = describeGame({
      kind: 'stream',
      productId: 'ZZZZZZZZZZZZ',
      slug: 'forza-horizon-6-premium-edition',
    });
    expect(game?.tunedIds).toEqual(['game:forza-horizon']);
  });

  it('uses the genre layout when no tuned preset exists', () => {
    const game: GameInfo = {
      key: 'x',
      title: 'X',
      archetype: 'fighting',
      nativeMouse: false,
      tunedIds: [],
    };
    expect(resolvePreset(game, ctx)).toMatchObject({
      reason: 'genre',
      preset: { id: 'layout:fighting' },
    });
  });

  it('prefers the preset the user picked for the game', () => {
    const game: GameInfo = {
      key: 'x',
      title: 'X',
      archetype: 'fighting',
      nativeMouse: false,
      tunedIds: [],
    };
    const result = resolvePreset(game, { ...ctx, assignments: { x: 'layout:racing' } });
    expect(result).toMatchObject({ reason: 'assigned', preset: { id: 'layout:racing' } });
  });

  it('uses the default when auto-detect is off or nothing is known', () => {
    const game: GameInfo = {
      key: 'x',
      title: 'X',
      archetype: 'fighting',
      nativeMouse: false,
      tunedIds: [],
    };
    expect(resolvePreset(game, { ...ctx, autoDetect: false }).reason).toBe('default');
    expect(resolvePreset(null, ctx).reason).toBe('default');
  });

  it('offers alternatives without duplicates', () => {
    const game = describeGame({ kind: 'stream', productId: '9N431PX143P8' })!;
    const ids = candidatePresets(game, ctx, []).map((p) => p.id);
    expect(ids[0]).toBe('game:forza-horizon');
    expect(ids).toContain('layout:racing');
    expect(new Set(ids).size).toBe(ids.length);
  });

  describe('Remote Play', () => {
    const remote = describeGame({ kind: 'remote' })!;
    const gta = 'game:gta-6';
    const driving = 'game:gta-6:driving';

    it('stands in for a game so a pick can be remembered', () => {
      expect(remote).toMatchObject({ key: REMOTE_PLAY_KEY, title: 'Remote Play', remote: true });
    });

    it('uses your default until you pick, never a genre guess', () => {
      expect(resolvePreset(remote, { ...ctx, defaultPresetId: 'layout:racing' })).toMatchObject({
        reason: 'default',
        preset: { id: 'layout:racing' },
      });
    });

    it('remembers the preset picked for it', () => {
      const result = resolvePreset(remote, { ...ctx, assignments: { [REMOTE_PLAY_KEY]: gta } });
      expect(result).toMatchObject({ reason: 'assigned', preset: { id: gta } });
    });

    it('offers every preset once: yours, then games, then genres', () => {
      const mine = { ...presets.get('layout:shooter')!, id: 'user:mine', name: 'Mine' };
      const all = new Map(presets).set(mine.id, mine);
      const ids = candidatePresets(remote, { ...ctx, presets: all }, [mine]).map((p) => p.id);
      expect(ids.slice(0, 2)).toEqual(['layout:action', 'user:mine']);
      expect(new Set(ids)).toEqual(new Set(all.keys()));
      expect(ids.length).toBe(all.size);
      expect(ids.indexOf(gta)).toBeLessThan(ids.indexOf('layout:shooter'));
    });

    it('lists the presets used there lately after the picked one', () => {
      const ids = candidatePresets(
        remote,
        {
          ...ctx,
          assignments: { [REMOTE_PLAY_KEY]: gta },
          remotePicks: ['game:elden-ring', gta, 'game:tekken-8'],
        },
        [],
      ).map((p) => p.id);
      expect(ids.slice(0, 4)).toEqual([gta, driving, 'game:elden-ring', 'game:tekken-8']);
      expect(new Set(ids).size).toBe(ids.length);
    });

    it('keeps recent picks out of cloud games', () => {
      const game = describeGame({ kind: 'stream', productId: '9N431PX143P8' })!;
      const ids = candidatePresets(game, { ...ctx, remotePicks: ['game:tekken-8'] }, []).map(
        (p) => p.id,
      );
      expect(ids).not.toContain('game:tekken-8');
    });

    it('stores recent picks newest first, once each, and only a few', () => {
      expect(sanitizeRemotePicks(['a', 'a', 3, '', 'b', 'x'.repeat(81), null])).toEqual(['a', 'b']);
      expect(sanitizeRemotePicks('nope')).toEqual([]);
      expect(withRemotePick(['a', 'b', 'c'], 'c')).toEqual(['c', 'a', 'b']);
      const many = Array.from({ length: 10 }, (_, i) => `p${i}`);
      expect(withRemotePick(many, 'new')).toHaveLength(MAX_REMOTE_PICKS);
      expect(withRemotePick(many, 'new')[0]).toBe('new');
    });

    it('lists the console games with GTA 6 first', () => {
      const ids = consoleOnlyPresetIds();
      expect(ids.slice(0, 2)).toEqual([gta, driving]);
      for (const id of [
        'game:red-dead-redemption-2',
        'game:elden-ring',
        'game:ea-sports-fc',
        'game:tekken-8',
        'game:street-fighter-6',
      ]) {
        expect(ids, id).toContain(id);
      }
    });

    it('keeps the picked game preset next to its other variants', () => {
      for (const [picked, next] of [
        [driving, gta],
        [gta, driving],
      ]) {
        const ids = candidatePresets(
          remote,
          { ...ctx, assignments: { [REMOTE_PLAY_KEY]: picked! } },
          [],
        ).map((p) => p.id);
        expect(ids.slice(0, 2)).toEqual([picked, next]);
      }
    });
  });

  it('drives GTA 6 with W and S only in the driving preset', () => {
    const foot = presets.get('game:gta-6')!;
    const car = presets.get('game:gta-6:driving')!;
    expect(foot.bindings.lsUp).toEqual(['KeyW']);
    expect(foot.bindings.rt).toEqual(['Mouse0']);
    expect(car.bindings.rt).toEqual(['KeyW']);
    expect(car.bindings.lt).toEqual(['KeyS']);
    expect(car.bindings.lsUp).toBeUndefined();
    expect(car.bindings.lsLeft).toEqual(['KeyA']);
    expect(car.name).toBe('GTA 6 (driving)');
  });

  it('drives GTA 5 and GTA 4 and rides in Bully with W and S only in their vehicle presets', () => {
    for (const [foot, ride, gas, brake] of [
      ['game:gta-5', 'game:gta-5:driving', 'rt', 'lt'],
      ['game:gta-4', 'game:gta-4:driving', 'rt', 'lt'],
      ['game:bully', 'game:bully:riding', 'a', 'x'],
    ] as const) {
      const walk = presets.get(foot)!;
      const car = presets.get(ride)!;
      expect(walk.bindings.lsUp, foot).toEqual(['KeyW']);
      expect(car.bindings[gas], ride).toContain('KeyW');
      expect(car.bindings[brake], ride).toContain('KeyS');
      expect(car.bindings.lsLeft, ride).toEqual(['KeyA']);
      expect(car.bindings.lsRight, ride).toEqual(['KeyD']);
    }
  });

  it('keeps the PC keys for the classic Rockstar games', () => {
    const gta5 = presets.get('game:gta-5')!;
    expect(gta5.bindings.rb).toEqual(['KeyQ']);
    expect(gta5.bindings.lb).toEqual(['Tab']);
    // Caps Lock presses both stick clicks, the special ability.
    expect(gta5.bindings.ls).toContain('CapsLock');
    expect(gta5.bindings.rs).toContain('CapsLock');
    const bully = presets.get('game:bully')!;
    expect(bully.bindings.x).toEqual(['ShiftLeft']);
    expect(bully.bindings.a).toContain('AltLeft');
    const rdr = presets.get('game:red-dead-redemption')!;
    expect(rdr.bindings.rs).toContain('Mouse1');
    expect(rdr.bindings.dpadUp).toContain('KeyH');
    // Escape frees the mouse, so every one pauses on P.
    for (const id of ['game:gta-5', 'game:gta-4', 'game:bully', 'game:red-dead-redemption']) {
      expect(presets.get(id)!.bindings.menu, id).toContain('KeyP');
    }
  });

  it('uses the PC keys for the newer console games', () => {
    const rdr2 = presets.get('game:red-dead-redemption-2')!;
    expect(rdr2.bindings.rt).toEqual(['Mouse0']);
    expect(rdr2.bindings.y).toContain('KeyE');
    expect(rdr2.bindings.ls).toContain('CapsLock');
    expect(rdr2.bindings.rs).toContain('CapsLock');
    expect(rdr2.bindings.menu).toContain('KeyP');
    const elden = presets.get('game:elden-ring')!;
    expect(elden.bindings.rb).toEqual(['Mouse0']);
    expect(elden.bindings.lb).toEqual(['Mouse2']);
    expect(elden.bindings.a).toContain('Space');
    expect(elden.bindings.b).toContain('ShiftLeft');
    // Fighters use the arcade 1 2 / 3 4 order on U I / J K.
    for (const id of ['game:tekken-8', 'game:street-fighter-6']) {
      const p = presets.get(id)!;
      expect(p.bindings.x, id).toEqual(['KeyU']);
      expect(p.bindings.y, id).toEqual(['KeyI']);
      expect(p.bindings.a, id).toEqual(['KeyJ']);
      expect(p.bindings.b, id).toContain('KeyK');
    }
    expect(presets.get('game:street-fighter-6')!.bindings.lt).toEqual(['KeyH']);
    expect(presets.get('game:ea-sports-fc')!.archetype).toBe('sports');
  });

  it('maps genres to layouts', () => {
    expect(archetypeForGenres(['Action & adventure', 'Shooter'])).toBe('shooter');
    expect(archetypeForGenres(['Racing & flying', 'Sports'])).toBe('racing');
    expect(archetypeForGenres([])).toBe('action');
    expect(gameById('9n431px143p8')?.title).toMatch(/Forza Horizon 6/);
  });

  it('keeps fighters on the fighting layout', () => {
    expect(archetypeForGenres(['Fighting'])).toBe('fighting');
    expect(archetypeForGenres(['Sports', 'Fighting', 'Simulation'])).toBe('fighting');
    expect(archetypeForGenres(['Family & kids', 'Fighting', 'Platformer'])).toBe('fighting');
  });

  it('treats Fighting after action or role playing as a side tag', () => {
    expect(archetypeForGenres(['Role playing', 'Action & adventure', 'Fighting'])).toBe('rpg');
    expect(archetypeForGenres(['Action & adventure', 'Fighting'])).toBe('action');
    expect(archetypeForGenres(['Action & adventure', 'Fighting', 'Platformer'])).toBe('platformer');
  });

  it('knows which layouts use the mouse', () => {
    expect(usesMouse(presets.get('layout:rpg')!)).toBe(true);
    expect(usesMouse(presets.get('layout:fighting')!)).toBe(false);
    const clicksOnly = structuredClone(presets.get('layout:fighting')!);
    clicksOnly.bindings.x = ['Mouse0'];
    expect(usesMouse(clicksOnly)).toBe(true);
  });

  it('knows which stick directions the mouse moves', () => {
    // Issue 13: the Action layout moves the right stick with the mouse and binds no keys
    // to it, so the editor has to say the mouse moves it instead of "Not bound".
    const action = presets.get('layout:action')!;
    expect(action.bindings.rsUp).toBeUndefined();
    expect(mouseDirections(action.mouse)).toEqual(['rsUp', 'rsDown', 'rsLeft', 'rsRight']);
    expect(mouseDirections({ ...DEFAULT_MOUSE, target: 'left' })).toEqual([
      'lsUp',
      'lsDown',
      'lsLeft',
      'lsRight',
    ]);
    expect(mouseDirections({ ...DEFAULT_MOUSE, mode: 'wheel' })).toEqual(['rsLeft', 'rsRight']);
    expect(mouseDirections({ ...DEFAULT_MOUSE, target: 'none' })).toEqual([]);
  });

  it('gives Where Winds Meet a layout that looks around with the mouse', () => {
    const game = describeGame({ kind: 'stream', productId: '9N76QGDS5GJR' })!;
    expect(game.title).toBe('Where Winds Meet');
    const { preset } = resolvePreset(game, ctx);
    expect(preset.id).toBe('layout:rpg');
    expect(preset.mouse.target).toBe('right');
  });
});
