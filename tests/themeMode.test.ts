import { readFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { STORAGE_KEY } from '../src/config';
import { parseSettings, type ThemeSetting } from '../src/lib/settings';
import { THEME_COLOR, applyTheme, resolveTheme } from '../src/lib/themeMode';

/* ------------------------------------------------------------------ */
/*  A tiny DOM: just what the theme code touches                       */
/* ------------------------------------------------------------------ */

function fakeDom({ saved, systemDark, reducedMotion = false }: { saved?: unknown; systemDark: boolean; reducedMotion?: boolean }) {
  const classes = new Set<string>();
  const meta = { content: '#FFFFFF', setAttribute(_: string, v: string) { this.content = v; } };
  const document = {
    documentElement: {
      classList: {
        contains: (c: string) => classes.has(c),
        add: (c: string) => classes.add(c),
        remove: (c: string) => classes.delete(c),
        toggle: (c: string, on?: boolean) => ((on ?? !classes.has(c)) ? classes.add(c) : classes.delete(c), classes.has(c)),
      },
      style: { colorScheme: '' },
    },
    querySelector: (sel: string) => (sel.includes('theme-color') ? meta : null),
  };
  const storage = new Map<string, string>(saved === undefined ? [] : [[`${STORAGE_KEY}:settings`, typeof saved === 'string' ? saved : JSON.stringify(saved)]]);
  const window = {
    matchMedia: (q: string) => ({
      matches: q.includes('prefers-color-scheme: dark') ? systemDark : q.includes('reduced-motion') ? reducedMotion : false,
      addEventListener() {},
    }),
  };
  const localStorage = { getItem: (k: string) => storage.get(k) ?? null };
  return { classes, meta, document, window, localStorage };
}

const html = readFileSync(path.join(__dirname, '../index.html'), 'utf8');
const bootScript = html.match(/<script id="theme-boot">([\s\S]*?)<\/script>/)?.[1] ?? '';

/** Run index.html's boot script the way the browser does, before any app code. */
function boot(saved: unknown, systemDark: boolean) {
  const dom = fakeDom({ saved, systemDark });
  vm.runInNewContext(bootScript, { document: dom.document, window: dom.window, localStorage: dom.localStorage, JSON });
  return dom;
}

describe('resolveTheme', () => {
  it('a saved Light or Dark beats the system setting', () => {
    expect(resolveTheme('light', true)).toBe('light');
    expect(resolveTheme('dark', false)).toBe('dark');
  });

  it('System follows prefers-color-scheme', () => {
    expect(resolveTheme('system', true)).toBe('dark');
    expect(resolveTheme('system', false)).toBe('light');
  });

  it('defaults to System when nothing (or nonsense) is saved', () => {
    expect(parseSettings({ v: 1 })?.theme).toBe('system');
    expect(parseSettings({ v: 1, theme: 'sepia' })?.theme).toBe('system');
    expect(parseSettings({ v: 1, theme: 'dark' })?.theme).toBe('dark');
  });
});

describe('index.html boot script (sets the class before the app renders)', () => {
  it('runs in <head> before the app bundle', () => {
    expect(bootScript.length).toBeGreaterThan(50);
    expect(html.indexOf('id="theme-boot"')).toBeLessThan(html.indexOf('</head>'));
    expect(html.indexOf('id="theme-boot"')).toBeLessThan(html.indexOf('src="/src/main.tsx"'));
    expect(bootScript).toContain(`'${STORAGE_KEY}:settings'`); // same key as the settings store
  });

  it.each<[ThemeSetting | undefined, boolean]>([
    ['light', true],
    ['light', false],
    ['dark', true],
    ['dark', false],
    ['system', true],
    ['system', false],
    [undefined, true],
    [undefined, false],
  ])('saved %s, system dark %s → same answer as resolveTheme', (theme, systemDark) => {
    const dom = boot(theme === undefined ? undefined : { v: 1, theme }, systemDark);
    const expected = resolveTheme(theme ?? 'system', systemDark);
    expect(dom.classes.has('dark')).toBe(expected === 'dark');
    expect(dom.document.documentElement.style.colorScheme).toBe(expected);
    expect(dom.meta.content).toBe(THEME_COLOR[expected]);
  });

  it('survives unreadable storage by following the system', () => {
    expect(boot('{not json', true).classes.has('dark')).toBe(true);
    expect(boot('{not json', false).classes.has('dark')).toBe(false);
  });
});

describe('applyTheme', () => {
  afterEach(() => vi.unstubAllGlobals());

  function stub(opts: Parameters<typeof fakeDom>[0]) {
    const dom = fakeDom(opts);
    vi.stubGlobal('document', dom.document);
    vi.stubGlobal('window', dom.window);
    return dom;
  }

  it('sets the class, color-scheme and browser bar colour', () => {
    const dom = stub({ systemDark: false });
    applyTheme('dark');
    expect([dom.classes.has('dark'), dom.document.documentElement.style.colorScheme, dom.meta.content]).toEqual([true, 'dark', '#1C1917']);
    applyTheme('light');
    expect([dom.classes.has('dark'), dom.document.documentElement.style.colorScheme, dom.meta.content]).toEqual([false, 'light', '#FFFFFF']);
  });

  it('fades only when asked and when motion is allowed', () => {
    let dom = stub({ systemDark: false });
    applyTheme('dark'); // first load
    expect(dom.classes.has('theme-transition')).toBe(false);
    applyTheme('light', { animate: true });
    expect(dom.classes.has('theme-transition')).toBe(true);

    vi.unstubAllGlobals();
    dom = stub({ systemDark: false, reducedMotion: true });
    applyTheme('dark', { animate: true });
    expect(dom.classes.has('theme-transition')).toBe(false);
    expect(dom.classes.has('dark')).toBe(true);
  });
});
