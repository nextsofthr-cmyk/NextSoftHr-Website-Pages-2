import { useEffect, useRef } from 'react';
import { useCurrency, convertUsdInText } from '../pages/homepage/context/CurrencyContext';

/**
 * Site-wide currency safety net.
 *
 * Components should price things with `formatMoney` / `formatText` from the global CurrencyContext.
 * Much of the site's copy, mock dashboards and data files still carry literal USD amounts
 * ("Save $38,000", "$5,450.00", "$32k"), so this watches the rendered text and re-prices any literal
 * USD amount into the currency picked in the header/footer. It remembers each original so switching
 * back to USD restores it exactly, and it picks up new text whenever React (or the translation layer)
 * writes it.
 *
 * Opt out for a subtree that must keep a fixed currency (e.g. a currency converter) with
 * `data-currency-fixed`.
 */

const HAS_USD = /(?<![A-Za-z])(?:US)?\$\s?\d/;
const SKIP_SELECTOR =
  'script, style, noscript, textarea, code, pre, [contenteditable="true"], [data-currency-fixed], #google_translate_element';

/** Original (as rendered by React) text of each text node we have converted. */
const originals = new WeakMap<Text, string>();
/** What we last wrote into each text node, to tell our own writes apart from React's. */
const written = new WeakMap<Text, string>();

function originalOf(node: Text): string {
  const current = node.nodeValue ?? '';
  if (written.has(node) && written.get(node) === current) {
    return originals.get(node) ?? current;
  }
  // New content written by React or the translation layer
  originals.set(node, current);
  written.delete(node);
  return current;
}

function write(node: Text, value: string) {
  written.set(node, value);
  if (node.nodeValue !== value) node.nodeValue = value;
}

/** Restore a node we had changed back to its original text. */
function release(node: Text, original: string) {
  if (written.has(node)) {
    written.delete(node);
    originals.delete(node);
    if (node.nodeValue !== original) node.nodeValue = original;
  }
}

function processElement(el: Element, format: (text: string) => string) {
  if (el.closest(SKIP_SELECTOR)) return;
  const texts: Text[] = [];
  let onlyText = el.childNodes.length > 0;
  el.childNodes.forEach((n) => {
    if (n.nodeType === Node.TEXT_NODE) texts.push(n as Text);
    else if (n.nodeType !== Node.COMMENT_NODE) onlyText = false;
  });
  if (!texts.length) return;

  if (onlyText && texts.length > 1) {
    // e.g. <span>{'$'}{amount}</span>: convert the pieces as one amount
    const origs = texts.map(originalOf);
    const combined = origs.join('');
    if (!HAS_USD.test(combined)) {
      texts.forEach((t, i) => release(t, origs[i]));
      return;
    }
    const converted = format(combined);
    if (converted === combined) {
      texts.forEach((t, i) => write(t, origs[i]));
      return;
    }
    texts.forEach((t, i) => write(t, i === 0 ? converted : ''));
    return;
  }

  for (const t of texts) {
    const orig = originalOf(t);
    if (!HAS_USD.test(orig)) {
      release(t, orig);
      continue;
    }
    write(t, format(orig));
  }
}

function collectElements(root: Node, into: Set<Element>) {
  if (root.nodeType === Node.TEXT_NODE) {
    if (root.parentElement) into.add(root.parentElement);
    return;
  }
  if (root.nodeType !== Node.ELEMENT_NODE) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const value = n.nodeValue ?? '';
    // Cheap pre-filter: only text with a "$" or that we already converted, plus split "$" + amount pairs
    if (value.includes('$') || written.has(n as Text) || /^\s*[\d.,]+\s*[kKmMbB]?\s*$/.test(value)) {
      if (n.parentElement) into.add(n.parentElement);
    }
  }
}

export function CurrencyTextSync() {
  const { currency, formatMoney } = useCurrency();
  const formatRef = useRef<(text: string) => string>((t) => t);

  formatRef.current = (text: string) =>
    currency === 'USD' ? text : convertUsdInText(text, formatMoney);

  // Re-price everything already on the page whenever the currency changes
  useEffect(() => {
    const els = new Set<Element>();
    collectElements(document.body, els);
    els.forEach((el) => processElement(el, formatRef.current));
  }, [currency]);

  // Keep new and updated text in step
  useEffect(() => {
    let pending = new Set<Element>();
    let scheduled = false;
    const flush = () => {
      scheduled = false;
      const batch = pending;
      pending = new Set();
      batch.forEach((el) => el.isConnected && processElement(el, formatRef.current));
    };
    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.type === 'characterData') {
          const parent = (m.target as Text).parentElement;
          if (parent) pending.add(parent);
        } else {
          if (m.target.nodeType === Node.ELEMENT_NODE) pending.add(m.target as Element);
          m.addedNodes.forEach((n) => collectElements(n, pending));
        }
      }
      if (!scheduled && pending.size) {
        scheduled = true;
        queueMicrotask(flush);
      }
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, []);

  return null;
}
