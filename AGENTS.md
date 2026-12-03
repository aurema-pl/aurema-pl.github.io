# AUREMA – strona aurema.pl (instrukcja dla agentów, np. Codex)

Statyczna strona firmy AUREMA (automatyzacja magazynowa) w [Astro](https://astro.build). Bez CMS: cała treść jest w plikach w tym repo. Po scaleniu zmian do `main` GitHub Actions buduje stronę i publikuje ją na GitHub Pages pod `aurema.pl`.

Zmiany zleca zwykle osoba nietechniczna, opisując je zwykłym językiem („zmień numer telefonu w stopce”, „dodaj realizację X”). Zrób dokładnie to, o co prosi, nic więcej, i opisz zmianę w PR prostym językiem.

## Gdzie co jest

| Co | Plik |
| --- | --- |
| Treść podstron | `src/pages/*.astro` (adres strony = ścieżka pliku, np. `src/pages/technologia/transport.astro` → `/technologia/transport/`) |
| Tytuł i opis strony dla Google | obiekt `strona` na górze pliku strony (`tytul`, `opis`) |
| Menu i nagłówek | `src/components/Naglowek.astro` (jedno menu, na telefonie to samo zwija się skryptem) |
| Stopka | `src/components/Stopka.astro` |
| Formularze | `src/components/FormularzKontakt.astro`, `src/components/FormularzPytanie.astro`, ustawienia w `src/dane/formularze.json` |
| Wspólny `<head>`, kolejność stylów i skryptów | `src/layouts/Uklad.astro` |
| Zdjęcia, filmy, PDF-y | `public/media/RRRR/MM/` (w HTML adres zaczyna się od `/media/`) |
| Wygląd | `public/css/*.css` (wspólne) i `public/css/strony/<strona>.css` (jedna strona) |
| Animacje i menu | `public/js/*.js` |

## Zasady

1. **Zmieniaj tekst, nie strukturę.** HTML pochodzi z kreatora Etch, a wygląd zależy od klas (`class="hero__title"`) i atrybutów `data-etch-element`, `data-scene` itp. Nie usuwaj ich i nie zmieniaj nazw klas, chyba że prośba dotyczy wyglądu.
2. **Nowy blok = kopia istniejącego.** Nową kartę, realizację, pytanie albo pozycję listy dodawaj, kopiując sąsiedni element tego samego rodzaju i podmieniając treść. Nie wymyślaj nowych klas.
3. **Zdjęcia**: zapisuj w `public/media/<rok>/<miesiąc>/` jako `.webp`, najlepiej do 1600 px szerokości. Każde `<img>` ma mieć sensowny `alt` po polsku oraz `width` i `height`. Jeśli kopiujesz `<img>` z `srcset`, a nie masz mniejszych wersji, usuń `srcset` i `sizes`, zostaw samo `src`.
4. **Nawiasy klamrowe** `{` `}` w treści psują Astro. Jeśli muszą być w tekście, wpisz `&#123;` i `&#125;`.
5. **Linki wewnętrzne** piszemy jako `/kontakt/` (z ukośnikiem na końcu), bez `https://aurema.pl`.
6. **Polszczyzna**: zwykły myślnik `-` albo półpauza `–`, polskie cudzysłowy „…”, bez anglicyzmów, jeśli jest polskie słowo.
7. Zostawiaj w treści znaczniki typu `[DO POTWIERDZENIA]`, dopóki prośba ich nie usuwa. To miejsca, na które firma jeszcze nie odpowiedziała.
8. Nie zmieniaj `public/css/00-*`, `11-automatic.css`, `12-*`, `13-*` ani `public/js/menu*.js`. To kod frameworków przeniesiony z WordPressa.
9. Nie dodawaj zależności npm ani zewnętrznych skryptów (analityka, czaty, czcionki z Google) bez wyraźnej prośby.

## Sprawdzenie przed PR

```bash
npm ci
npm run build
```

Build musi przejść bez błędów. Po zmianie w `.astro` uruchom też `npm run format`. Podgląd lokalny: `npm run dev`, potem http://localhost:4321.

## Formularze

Wysyłają przez [Web3Forms](https://web3forms.com) (obsługuje `public/js/formularze.js`). Klucz `kluczWeb3Forms` w `src/dane/formularze.json` jest publiczny z założenia. Wiadomości trafiają na skrzynkę, dla której klucz założono. Pusty klucz oznacza, że formularz pokazuje komunikat „nie jest jeszcze podłączony”.

## Czego tu nie ma (celowo)

- Pojedyncze strony realizacji i materiałów: w WordPressie były puste, treść jest na listach `/realizacje/` i `/materialy-do-pobrania/`.
- Bloga i wpisów: sekcja „Co nowego” na `/spolecznosc/` jest pusta tak jak w oryginale.
