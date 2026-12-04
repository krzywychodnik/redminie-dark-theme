# Redmine Dark Theme & Custom Scripts

English | [Polski](#polski)

A browser extension (Manifest V3) that automatically detects Redmine instances, applies a flat dark theme, and lets you run custom JavaScript scripts.

## Features

- Automatic detection of Redmine pages (via meta tags, DOM structure, `body` classes, and footer) without manually configuring domains.
- Flat dark theme based on CSS variables — overrides colors only, without changing layout, shadows, or adding glossy effects.
- Prevents white flash on page load (FOUC) by caching detected domains in `localStorage`.
- Custom JS injection in two execution worlds (`ISOLATED` and `MAIN`) via `chrome.scripting`, bypassing page CSP restrictions.
- Popup panel to toggle the theme and custom scripts globally, and to set per-domain overrides (`Auto`, `Force ON`, `Force OFF`).

## Installation

### Chrome / Edge / Brave / Opera

1. Open `chrome://extensions` (or `edge://extensions`).
2. Enable **Developer mode**.
3. Click **Load unpacked** and select the project directory.

### Firefox

1. Open `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on** and select `manifest.json`.

## Usage

Click the extension icon to open the popup panel:

- **Ciemny motyw (globalnie)** — toggles the dark theme globally across all sites.
- **Własne skrypty JS** — toggles execution of files in `scripts/`.
- **Tryb dla tej domeny** (per-domain mode):
  - `Auto` — active when the page is detected as Redmine.
  - `Wymuś WŁ.` — forces activation on the current domain even without automatic detection.
  - `Wymuś WYŁ.` — disables the extension on the current domain.

## Customization

- **Theme colors**: edit the `--rd-*` variables in `:root` at the top of `styles/dark-redmine.css`.
- **Custom JS scripts**:
  - `scripts/custom.js` — runs in the `ISOLATED` world (access to DOM and `chrome.*` extension APIs).
  - `scripts/page-context.js` — runs in the `MAIN` world (direct access to `window`, `jQuery`, and Redmine page objects).

After editing files, reload the extension on `chrome://extensions`.

## Project Structure

- `manifest.json` — extension configuration (Manifest V3).
- `background.js` — service worker handling settings and CSS/JS injection via `chrome.scripting`.
- `content/detector.js` — Redmine detection and `localStorage` caching.
- `styles/dark-redmine.css` — dark theme stylesheet.
- `scripts/custom.js` — custom scripts operating on the DOM.
- `scripts/page-context.js` — custom scripts operating in the page context.
- `popup/` — popup UI (`popup.html`, `popup.css`, `popup.js`).
- `icons/` — extension icons.

## Permissions

- `storage` — saves global settings and per-domain overrides.
- `scripting` — injects the dark theme CSS and custom JS scripts.
- `activeTab` — reads information about the current tab in the popup.
- `<all_urls>` — enables automatic Redmine detection on any URL (including internal networks).

---

## Polski

Rozszerzenie do przeglądarki (Manifest V3), które automatycznie wykrywa instancje Redmine, nakłada płaski ciemny motyw i pozwala uruchamiać własne skrypty JavaScript.

### Funkcje

- Automatyczne wykrywanie stron Redmine (na podstawie meta tagów, struktury DOM, klas `body` i stopki) bez ręcznego dodawania domen.
- Płaski ciemny motyw oparty na zmiennych CSS — nadpisuje wyłącznie kolory, bez zmian układu, cieni i efektów glossy.
- Ochrona przed białym błyskiem podczas ładowania strony (FOUC) dzięki zapisywaniu wykrytych domen w `localStorage`.
- Obsługa własnych skryptów JS w dwóch kontekstach (`ISOLATED` i `MAIN`), wstrzykiwanych przez `chrome.scripting` z pominięciem ograniczeń CSP.
- Panel popup do globalnego włączania/wyłączania motywu i skryptów oraz ustawiania wyjątków dla bieżącej domeny (`Auto`, `Wymuś WŁ.`, `Wymuś WYŁ.`).

### Instalacja

#### Chrome / Edge / Brave / Opera

1. Otwórz `chrome://extensions` (lub `edge://extensions`).
2. Włącz **Tryb dewelopera** (Developer mode).
3. Kliknij **Załaduj rozpakowane** (Load unpacked) i wybierz katalog projektu.

#### Firefox

1. Otwórz `about:debugging#/runtime/this-firefox`.
2. Kliknij **Załaduj tymczasowy dodatek** (Load Temporary Add-on) i wskaż plik `manifest.json`.

### Obsługa

Po kliknięciu ikony rozszerzenia otwiera się panel z następującymi opcjami:

- **Ciemny motyw (globalnie)** — włącza lub wyłącza motyw na wszystkich stronach.
- **Własne skrypty JS** — włącza lub wyłącza uruchamianie plików z katalogu `scripts/`.
- **Tryb dla tej domeny**:
  - `Auto` — motyw działa, jeśli strona zostanie rozpoznana jako Redmine.
  - `Wymuś WŁ.` — wymusza aktywację na bieżącej domenie nawet bez automatycznego wykrycia.
  - `Wymuś WYŁ.` — wyłącza rozszerzenie na bieżącej domenie.

### Dostosowanie

- **Kolory motywu**: edytuj zmienne `--rd-*` w sekcji `:root` na początku pliku `styles/dark-redmine.css`.
- **Własne skrypty JS**:
  - `scripts/custom.js` — uruchamiany w środowisku `ISOLATED` (dostęp do DOM oraz API `chrome.*`).
  - `scripts/page-context.js` — uruchamiany w środowisku `MAIN` (bezpośredni dostęp do `window`, `jQuery` i obiektów strony Redmine).

Po wprowadzeniu zmian w plikach odśwież rozszerzenie na stronie `chrome://extensions`.

### Struktura projektu

- `manifest.json` — konfiguracja rozszerzenia (Manifest V3).
- `background.js` — service worker obsługujący ustawienia oraz wstrzykiwanie CSS i JS przez `chrome.scripting`.
- `content/detector.js` — wykrywanie instancji Redmine i obsługa cache w `localStorage`.
- `styles/dark-redmine.css` — arkusz stylów ciemnego motywu.
- `scripts/custom.js` — miejsce na własne skrypty działające na DOM.
- `scripts/page-context.js` — miejsce na własne skrypty działające w kontekście strony.
- `popup/` — interfejs panelu sterowania rozszerzenia (`popup.html`, `popup.css`, `popup.js`).
- `icons/` — ikony rozszerzenia.

### Uprawnienia

- `storage` — zapisywanie ustawień globalnych oraz wyjątków dla domen.
- `scripting` — wstrzykiwanie arkusza CSS i własnych skryptów JS.
- `activeTab` — odczyt informacji o bieżącej karcie w panelu popup.
- `<all_urls>` — automatyczne wykrywanie instancji Redmine pod dowolnym adresem (w tym w sieciach wewnętrznych).
