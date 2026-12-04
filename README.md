# Redmine Dark Theme & Custom Scripts

Rozszerzenie do przeglądarki (Manifest V3), które automatycznie wykrywa instancje Redmine, nakłada płaski ciemny motyw i pozwala uruchamiać własne skrypty JavaScript.

## Funkcje

- Automatyczne wykrywanie stron Redmine (na podstawie meta tagów, struktury DOM, klas `body` i stopki) bez ręcznego dodawania domen.
- Płaski ciemny motyw oparty na zmiennych CSS — nadpisuje wyłącznie kolory, bez zmian układu, cieni i efektów glossy.
- Ochrona przed białym błyskiem podczas ładowania strony (FOUC) dzięki zapisywaniu wykrytych domen w `localStorage`.
- Obsługa własnych skryptów JS w dwóch kontekstach (`ISOLATED` i `MAIN`), wstrzykiwanych przez `chrome.scripting` z pominięciem ograniczeń CSP.
- Panel popup do globalnego włączania/wyłączania motywu i skryptów oraz ustawiania wyjątków dla bieżącej domeny (`Auto`, `Wymuś WŁ.`, `Wymuś WYŁ.`).

## Instalacja

### Chrome / Edge / Brave / Opera

1. Otwórz `chrome://extensions` (lub `edge://extensions`).
2. Włącz **Tryb dewelopera** (Developer mode).
3. Kliknij **Załaduj rozpakowane** (Load unpacked) i wybierz katalog projektu.

### Firefox

1. Otwórz `about:debugging#/runtime/this-firefox`.
2. Kliknij **Załaduj tymczasowy dodatek** (Load Temporary Add-on) i wskaż plik `manifest.json`.

## Obsługa

Po kliknięciu ikony rozszerzenia otwiera się panel z następującymi opcjami:

- **Ciemny motyw (globalnie)** — włącza lub wyłącza motyw na wszystkich stronach.
- **Własne skrypty JS** — włącza lub wyłącza uruchamianie plików z katalogu `scripts/`.
- **Tryb dla tej domeny**:
  - `Auto` — motyw działa, jeśli strona zostanie rozpoznana jako Redmine.
  - `Wymuś WŁ.` — wymusza aktywację na bieżącej domenie nawet bez automatycznego wykrycia.
  - `Wymuś WYŁ.` — wyłącza rozszerzenie na bieżącej domenie.

## Dostosowanie

- **Kolory motywu**: edytuj zmienne `--rd-*` w sekcji `:root` na początku pliku `styles/dark-redmine.css`.
- **Własne skrypty JS**:
  - `scripts/custom.js` — uruchamiany w środowisku `ISOLATED` (dostęp do DOM oraz API `chrome.*`).
  - `scripts/page-context.js` — uruchamiany w środowisku `MAIN` (bezpośredni dostęp do `window`, `jQuery` i obiektów strony Redmine).

Po wprowadzeniu zmian w plikach odśwież rozszerzenie na stronie `chrome://extensions`.

## Struktura projektu

- `manifest.json` — konfiguracja rozszerzenia (Manifest V3).
- `background.js` — service worker obsługujący ustawienia oraz wstrzykiwanie CSS i JS przez `chrome.scripting`.
- `content/detector.js` — wykrywanie instancji Redmine i obsługa cache w `localStorage`.
- `styles/dark-redmine.css` — arkusz stylów ciemnego motywu.
- `scripts/custom.js` — miejsce na własne skrypty działające na DOM.
- `scripts/page-context.js` — miejsce na własne skrypty działające w kontekście strony.
- `popup/` — interfejs panelu sterowania rozszerzenia (`popup.html`, `popup.css`, `popup.js`).
- `icons/` — ikony rozszerzenia.

## Uprawnienia

- `storage` — zapisywanie ustawień globalnych oraz wyjątków dla domen.
- `scripting` — wstrzykiwanie arkusza CSS i własnych skryptów JS.
- `activeTab` — odczyt informacji o bieżącej karcie w panelu popup.
- `<all_urls>` — automatyczne wykrywanie instancji Redmine pod dowolnym adresem (w tym w sieciach wewnętrznych).
