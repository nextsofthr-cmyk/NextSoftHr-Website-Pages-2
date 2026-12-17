/**
 * Global Translation & Language Synchronization Manager
 *
 * Provides:
 * 1. React <-> Google Translate DOM bridging. Google Translate swaps every text node it translates for a
 *    <font> wrapper (`parent.insertBefore(font, text); parent.removeChild(text)`) and keeps the original
 *    text node detached. React keeps updating that detached node, so without help prices, counters and
 *    toggled labels would freeze, and removed/inserted content would go missing or linger. We record which
 *    <font> replaced which text node and route React's DOM operations to it.
 * 2. Invisible Google Translate engine that translates the website's body content into
 *    English (en), French (fr), Portuguese (pt), and Spanish (es)
 * 3. Unified cross-page and cross-context language synchronization across all pages
 */

declare global {
  interface Window {
    google?: any;
    googleTranslateElementInit?: () => void;
    __nextsoft_translation_initialized?: boolean;
    __nextsoft_dom_patched?: boolean;
  }
}

type Lang = 'en' | 'fr' | 'pt' | 'es';

const STORAGE_KEYS = [
  'nextsofthr-language',
  'nextsofthr-lang',
  'nextsofthr_language',
  'nextsoft_language'
];

/** Detached original text node -> the Google <font> wrapper now shown in its place. */
const googleReplacements = new WeakMap<Node, Element>();

const isTranslated = () =>
  typeof document !== 'undefined' &&
  (document.documentElement.classList.contains('translated-ltr') ||
    document.documentElement.classList.contains('translated-rtl'));

/** The Google wrapper standing in for a detached text node, if it is still on the page. */
function liveReplacement(node: Node): Element | undefined {
  const font = googleReplacements.get(node);
  return font && font.isConnected ? font : undefined;
}

/** True when a string carries words that need translating (not just numbers, symbols or codes). */
const hasWords = (text: string) => /\p{L}{3,}/u.test(text);

let retranslateTimer: ReturnType<typeof setTimeout> | undefined;
let retranslating = false;

/** Re-run Google Translate so freshly changed wording gets translated (debounced). */
function scheduleRetranslate() {
  if (retranslating) return;
  if (retranslateTimer) clearTimeout(retranslateTimer);
  retranslateTimer = setTimeout(() => {
    retranslateTimer = undefined;
    const lang = getSavedLanguage();
    if (lang === 'en' || !isTranslated()) return;
    retranslating = true;
    // Restoring puts the original (up-to-date) React text nodes back; translating again picks them up.
    restoreOriginal();
    setTimeout(() => {
      // The visitor may have switched language in the meantime
      if (getSavedLanguage() === lang) selectComboLanguage(lang);
      setTimeout(() => {
        retranslating = false;
      }, 1200);
    }, 60);
  }, 700);
}

function cancelRetranslate() {
  if (retranslateTimer) clearTimeout(retranslateTimer);
  retranslateTimer = undefined;
}

/**
 * Patch the DOM so React keeps working on nodes Google Translate has swapped out.
 */
export function patchReactDomForTranslation() {
  if (typeof window === 'undefined' || window.__nextsoft_dom_patched) return;
  window.__nextsoft_dom_patched = true;

  if (typeof Node !== 'function' || !Node.prototype) return;

  const originalRemoveChild = Node.prototype.removeChild;
  Node.prototype.removeChild = function <T extends Node>(child: T): T {
    if (child.parentNode !== this) {
      // React removing a text node Google already replaced: remove the visible translation too.
      const font = liveReplacement(child);
      if (font && font.parentNode) {
        originalRemoveChild.call(font.parentNode, font);
        googleReplacements.delete(child);
        return child;
      }
      if (child.parentNode) {
        return child.parentNode.removeChild(child) as T;
      }
      return child;
    }
    // Google Translate removes the original text right after inserting its <font> before it.
    if (child.nodeType === Node.TEXT_NODE) {
      const prev = child.previousSibling;
      if (prev && prev.nodeName === 'FONT') {
        googleReplacements.set(child, prev as Element);
      }
    }
    return originalRemoveChild.call(this, child) as T;
  };

  const originalInsertBefore = Node.prototype.insertBefore;
  Node.prototype.insertBefore = function <T extends Node>(newNode: T, referenceNode: Node | null): T {
    if (referenceNode && referenceNode.parentNode !== this) {
      // React inserting before a text node Google replaced: insert before the translation instead.
      const font = liveReplacement(referenceNode);
      if (font && font.parentNode === this) {
        return originalInsertBefore.call(this, newNode, font) as T;
      }
      if (referenceNode.parentNode) {
        return referenceNode.parentNode.insertBefore(newNode, referenceNode) as T;
      }
      // Unknown reference: append rather than silently dropping the content.
      return originalInsertBefore.call(this, newNode, null) as T;
    }
    return originalInsertBefore.call(this, newNode, referenceNode) as T;
  };

  // React updates text through `nodeValue`; keep the visible translation in step with it.
  const patchTextSetter = (proto: object, prop: 'nodeValue' | 'data') => {
    const desc = Object.getOwnPropertyDescriptor(proto, prop);
    if (!desc || !desc.set || !desc.get) return;
    Object.defineProperty(proto, prop, {
      ...desc,
      set(this: Node, value: string) {
        desc.set!.call(this, value);
        if (this.nodeType !== Node.TEXT_NODE || this.isConnected) return;
        const font = liveReplacement(this);
        if (!font) return;
        font.textContent = value ?? '';
        if (hasWords(String(value ?? ''))) scheduleRetranslate();
      },
    });
  };
  patchTextSetter(Node.prototype, 'nodeValue');
  patchTextSetter(CharacterData.prototype, 'data');
}

/**
 * Get current saved language from localStorage or browser
 */
export function getSavedLanguage(): Lang {
  if (typeof window === 'undefined') return 'en';
  try {
    for (const key of STORAGE_KEYS) {
      const val = localStorage.getItem(key);
      if (val === 'en' || val === 'fr' || val === 'pt' || val === 'es') {
        return val;
      }
    }
    const nav = navigator.language?.slice(0, 2).toLowerCase();
    if (nav === 'fr' || nav === 'pt' || nav === 'es') {
      return nav;
    }
  } catch {}
  return 'en';
}

/**
 * Set the googtrans cookie for domain, subdomains, and root path
 */
function setGoogtransCookie(lang: string) {
  if (typeof document === 'undefined') return;
  const cookieVal = lang === 'en' ? '' : `/en/${lang}`;
  const hostname = window.location.hostname;
  const expire = lang === 'en' ? 'expires=Thu, 01 Jan 1970 00:00:00 UTC;' : 'path=/;';

  document.cookie = `googtrans=${cookieVal}; path=/; ${expire}`;
  document.cookie = `googtrans=${cookieVal}; path=/; domain=${hostname}; ${expire}`;

  if (hostname.includes('.')) {
    const parts = hostname.split('.');
    if (parts.length >= 2) {
      const rootDomain = '.' + parts.slice(-2).join('.');
      document.cookie = `googtrans=${cookieVal}; path=/; domain=${rootDomain}; ${expire}`;
    }
  }
}

/** Ask Google Translate to show the original (English) page. */
function restoreOriginal(): boolean {
  try {
    const frames = Array.from(document.querySelectorAll('iframe')) as HTMLIFrameElement[];
    for (const frame of frames) {
      const btn = frame.contentDocument?.querySelector('[id$=".restore"]') as HTMLElement | null;
      if (btn) {
        btn.click();
        return true;
      }
    }
  } catch {}
  return !isTranslated();
}

function selectComboLanguage(lang: string): boolean {
  const select = document.querySelector('.goog-te-combo') as HTMLSelectElement | null;
  if (!select) return false;
  select.value = lang;
  select.dispatchEvent(new Event('change', { bubbles: true }));
  return true;
}

/** Google's translated text wrappers still present in the page (outside its own widget). */
const leftoverTranslations = () =>
  Array.from(document.querySelectorAll('body font[dir="auto"]')).some(
    (el) => !el.closest('#google_translate_element, .skiptranslate')
  );

let selectTimer: ReturnType<typeof setTimeout> | undefined;

/**
 * Drive Google Translate to the requested language on a page that is currently untranslated.
 * The short delay lets React commit any page-dictionary text first, so Google translates the new DOM.
 */
function applyGoogleComboLanguage(lang: string): boolean {
  if (typeof document === 'undefined') return false;
  if (!document.querySelector('.goog-te-combo')) return false;

  cancelRetranslate();
  if (selectTimer) clearTimeout(selectTimer);
  if (lang === 'en') return true; // the untranslated page already is English

  selectTimer = setTimeout(() => {
    selectTimer = undefined;
    if (getSavedLanguage() === lang && !isTranslated()) selectComboLanguage(lang);
  }, 250);
  return true;
}

/** Apply a language to Google Translate, retrying while its widget is still loading. */
function applyWhenReady(lang: string, attempt = 0) {
  if (applyGoogleComboLanguage(lang)) return;
  if (attempt < 20) setTimeout(() => applyWhenReady(lang, attempt + 1), 300);
}

/**
 * Initialize Google Translate Script and Elements
 */
export function initTranslationManager() {
  if (typeof window === 'undefined') return;

  patchReactDomForTranslation();

  if (window.__nextsoft_translation_initialized) return;
  window.__nextsoft_translation_initialized = true;

  const initialLang = getSavedLanguage();
  setGoogtransCookie(initialLang);

  // Ensure container exists
  let container = document.getElementById('google_translate_element');
  if (!container) {
    container = document.createElement('div');
    container.id = 'google_translate_element';
    container.style.display = 'none';
    container.style.position = 'absolute';
    container.style.top = '-9999px';
    container.style.left = '-9999px';
    document.body.appendChild(container);
  }

  // Define Google Translate Init Callback
  window.googleTranslateElementInit = function () {
    try {
      new window.google.translate.TranslateElement(
        {
          // The site is authored in English. The default (non-SIMPLE) layout is
          // required: it is the only one that renders the hidden `.goog-te-combo`
          // <select> that applyGoogleComboLanguage drives.
          pageLanguage: 'en',
          includedLanguages: 'en,fr,pt,es',
          autoDisplay: false,
        },
        'google_translate_element'
      );

      // Apply whatever language is current once the widget is ready
      applyWhenReady(getSavedLanguage());
    } catch (e) {
      console.warn('Google Translate init notice:', e);
    }
  };

  // Inject Script if not present
  if (!document.getElementById('google-translate-script')) {
    const script = document.createElement('script');
    script.id = 'google-translate-script';
    script.type = 'text/javascript';
    script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
    script.async = true;
    document.head.appendChild(script);
  }
}

/**
 * Bring Google Translate in line with a language without re-broadcasting it.
 * Safe to call repeatedly; used by the global LanguageProvider whenever its language changes.
 *
 * Switching away from a page Google has already translated is done with a reload. Live, Google's
 * restore/re-translate races React's own dictionary re-render and can leave mixed-language text;
 * a reload starts both from the saved language and is always clean.
 */
let activeLanguage: Lang | undefined;

export function syncTranslationLanguage(lang: Lang) {
  if (typeof window === 'undefined') return;
  const previous = activeLanguage ?? getSavedLanguage();
  activeLanguage = lang;
  persistLanguage(lang);
  setGoogtransCookie(lang);

  // Only an actual change of language can need a reload (never on mount or a repeated sync).
  if (lang !== previous && (isTranslated() || leftoverTranslations())) {
    cancelRetranslate();
    window.location.reload();
    return;
  }
  if (!isTranslated()) applyWhenReady(lang);
}

function persistLanguage(lang: Lang) {
  try {
    for (const key of STORAGE_KEYS) {
      localStorage.setItem(key, lang);
    }
    document.documentElement.lang = lang;
  } catch {}
}

/**
 * Switch global language across the entire application:
 * 1. Saves to all localStorage keys
 * 2. Updates document.documentElement.lang
 * 3. Applies Google Translate cookie and changes combo
 * 4. Dispatches custom event for all page LanguageProviders
 */
export function setGlobalLanguage(lang: Lang) {
  if (typeof window === 'undefined') return;

  // 1-2. Save, set cookies & drive Google Translate (reloads if a translation is already showing)
  syncTranslationLanguage(lang);

  // 3. Dispatch global custom event for React contexts
  window.dispatchEvent(new CustomEvent('nextsoft-language-change', { detail: lang }));
}

/**
 * Re-trigger translation on dynamic route change if needed
 */
export function reapplyLanguageOnRouteChange() {
  if (typeof window === 'undefined') return;
  const currentLang = getSavedLanguage();
  if (currentLang !== 'en' && !isTranslated()) {
    setTimeout(() => applyWhenReady(currentLang), 200);
  }
}
