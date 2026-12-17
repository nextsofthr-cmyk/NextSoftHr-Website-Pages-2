---
description: Mandatory website quality, theming, i18n/currency, and responsiveness rules for all NextSoftHR pages
---

# NextSoftHR Website Rules (Always Apply to Every Page)

Whenever creating, editing, or auditing **any page or component** in this website, always follow all four rules below:

## 1. Currency & Language Switcher Compatibility
- Connect every page to the shared global `CurrencyContext` (`src/pages/homepage/context/CurrencyContext.tsx`) and `LanguageContext` (`src/pages/homepage/context/LanguageContext.tsx`) rather than isolated or hardcoded values.
- Ensure switching currencies in the header/footer dynamically updates all prices, plans, add-ons, calculators, and monetary figures on the page.
- Ensure switching languages in the header/footer updates visible text, headings, labels, navigation, and CTAs cleanly without breaking layouts or clipping text.

## 2. Full Dark Mode & Light Mode Support
- Use the shared global `ThemeContext` (`src/pages/homepage/context/ThemeContext.tsx`) — never introduce duplicate local `theme` state that toggles or strips `.dark` on `document.documentElement`.
- Style every section, card, navbar, footer, modal, dropdown, table, badge, button, and form field with valid Tailwind `dark:` variants (never use non-existent Tailwind tokens like `slate-850` or `slate-750`, and never leave hardcoded `bg-white` or dark text without matching `dark:` equivalents).
- Keep logos and icons free of unwanted solid white background boxes in both light and dark modes, with high contrast and clean readability in both themes.

## 3. Proactive UI & Interaction Polish
- Whenever working on a page, proactively inspect the surrounding UI and fix any broken, misaligned, overlapping, poorly contrasted, wrapping, or non-functional UI elements you encounter — even if not explicitly requested.
- Verify interactive elements (buttons, links, dropdowns, modals, tabs, sliders, forms, and checkout flows) work reliably and look polished.

## 4. Full Responsiveness Across All Screens
- Ensure every page, section, card grid, table, modal, and navigation control is fully responsive across mobile (`320px–640px`), tablet (`640px–1024px`), laptop (`1024px–1280px`), and desktop (`1280px+`) viewports.
- Prevent horizontal overflow on small screens, stack multi-column layouts cleanly on mobile, wrap wide tables in horizontal scroll containers, ensure adequate touch target sizing, and keep headings, pills, and action buttons clean without awkward wrapping.
