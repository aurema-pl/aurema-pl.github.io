# AUREMA – strona aurema.pl (instrukcja dla agentów, np. Codex)

Statyczna strona firmy AUREMA (automatyzacja magazynowa) w [Astro](https://astro.build). Bez CMS: cała treść jest w plikach w tym repo. Po scaleniu zmian do `main` GitHub Actions buduje stronę i publikuje ją na GitHub Pages. Dziś strona jest pod adresem https://aurema-pl.github.io/, docelowo pod `aurema.pl` (domenę przełącza właściciel repozytorium, nie agent).

Zmiany zleca zwykle osoba nietechniczna, opisując je zwykłym językiem („zmień numer telefonu w stopce”, „dodaj realizację X”). Nie zna GitHuba ani kodu. Zrób dokładnie to, o co prosi, nic więcej, i opisz zmianę w PR prostym językiem (wzór niżej, w „Opis PR”). Gdy prośba jest niejasna albo brakuje danych, zapytaj, zamiast zgadywać.

## Jak zmiana trafia na stronę

1. Agent robi zmianę na osobnej gałęzi i otwiera pull request (PR) do `main`. Nigdy nie zapisuje wprost do `main`.
2. GitHub Actions sam buduje stronę i ją sprawdza (workflow „Strona”, zadanie `build`) oraz wpisuje w PR komentarz „Podgląd zmian na stronie” ze zrzutami stron przed zmianą i po zmianie (workflow „Podgląd zmian”).
3. Osoba zlecająca ogląda zrzuty i klika „Merge pull request”. Agent nie scala PR sam.
4. Po scaleniu strona publikuje się sama w 2-3 minuty.

Jedno zlecenie to jeden PR. Nie łącz w jednym PR rzeczy, o które nie było prośby.

## Gdzie co jest

| Co | Plik |
| --- | --- |
| Treść podstron | `src/pages/*.astro` (adres strony = ścieżka pliku, np. `src/pages/technologia/transport.astro` → `/technologia/transport/`) |
| Tytuł i opis strony dla Google | obiekt `strona` na górze pliku strony (`tytul`, `opis`) |
| Menu i nagłówek | `src/components/Naglowek.astro` (jedno menu, na telefonie to samo zwija się skryptem) |
| Stopka | `src/components/Stopka.astro` |
| Formularze | `src/components/FormularzKontakt.astro`, `src/components/FormularzPytanie.astro`, ustawienia w `src/dane/formularze.json` |
| Wspólny `<head>`, kolejność stylów i skryptów | `src/layouts/Uklad.astro` |
| Zdjęcia, filmy, PDF-y | `public/media/RRRR/MM/` (w HTML adres zaczyna się od `/media/`). Spisu zdjęć nie ma: szukaj po nazwie pliku i po `alt` w `src/`. Pliki z rozmiarem w nazwie (`-300x224.webp`) to miniatury do `srcset`, nie osobne zdjęcia |
| Instrukcja dla osoby, która zleca zmiany | `JAK-ZMIENIAC-STRONE.md` (z tekstem do wklejenia do ChatGPT; nie zmieniaj bez prośby) |
| Kontrola zbudowanej strony | `scripts/sprawdz.mjs` (uruchamia ją `npm test`) |
| Publikacja i podgląd zmian w PR | `.github/workflows/strona.yml`, `.github/workflows/podglad.yml`, `scripts/podglad.mjs` (nie zmieniaj bez wyraźnej prośby) |
| Wygląd | `public/css/*.css` (wspólne) i `public/css/strony/<strona>.css` (jedna strona) |
| Bloki wspólne wielu stron (nagłówki podstron, rozwiązania, realizacja, wezwanie końcowe) | `src/components/bloki/*.astro` (opis propsów na górze każdego pliku) |
| Style nagłówka i menu, bloków wspólnych, stopki | `public/css/04-etch-baza.css`, `public/css/04-bloki.css`, `public/css/04-etch-stopka.css` (działają na wszystkich stronach) |
| Zasady wyglądu, katalog bloków, nowa podstrona krok po kroku | `WYGLAD.md` |
| Podgląd wszystkich bloków, kolorów, tekstów i przycisków | strona `/wzornik/`: `src/pages/wzornik.astro`, styl `public/css/strony/wzornik.css`, karta opisu `src/components/wzornik/` (poza menu, stopką i Google) |
| Animacje i menu | `public/js/*.js` |

## Zasady

1. **Zmieniaj tekst, nie strukturę.** HTML pochodzi z kreatora Etch, a wygląd zależy od klas (`class="hero__title"`) i atrybutów `data-etch-element`, `data-scene` itp. Nie usuwaj ich i nie zmieniaj nazw klas, chyba że prośba dotyczy wyglądu.
2. **Nowy blok = kopia istniejącego.** Nową kartę, realizację, pytanie albo pozycję listy dodawaj, kopiując sąsiedni element tego samego rodzaju i podmieniając treść. Nie wymyślaj nowych klas. Wyjątek: zupełnie nowa sekcja dostaje własną klasę (patrz „Budowa sekcji” w `WYGLAD.md`).
3. **Zdjęcia**: zapisuj w `public/media/<rok>/<miesiąc>/` jako `.webp`, najlepiej do 1600 px szerokości. Każde `<img>` ma mieć sensowny `alt` po polsku oraz `width` i `height`. Jeśli kopiujesz `<img>` z `srcset`, a nie masz mniejszych wersji, usuń `srcset` i `sizes`, zostaw samo `src`.
4. **Nawiasy klamrowe** `{` `}` w treści psują Astro. Jeśli muszą być w tekście, wpisz `&#123;` i `&#125;`. Nie dotyczy tekstu w propsach komponentów (`tytul="..."`): tam klamry działają bez zamiany, a encje wyszłyby dosłownie.
5. **Linki wewnętrzne** piszemy jako `/kontakt/` (z ukośnikiem na końcu), bez `https://aurema.pl`.
6. **Polszczyzna**: zwykły myślnik `-` albo półpauza `–`, polskie cudzysłowy „…”, bez anglicyzmów, jeśli jest polskie słowo.
7. Zostawiaj w treści znaczniki typu `[DO POTWIERDZENIA]` i `[DO UZUPEŁNIENIA]`, dopóki prośba ich nie usuwa. To miejsca, na które firma jeszcze nie odpowiedziała. Gdy prośba podaje brakującą treść (np. numer telefonu tam, gdzie stoi `[DO UZUPEŁNIENIA]`), wstaw ją w miejsce znacznika.
8. Nie zmieniaj `public/css/00-*`, `11-automatic.css`, `12-*`, `13-*` ani `public/js/menu*.js`. To kod frameworków przeniesiony z WordPressa.
9. Nie dodawaj zależności npm ani zewnętrznych skryptów (analityka, czaty, czcionki z Google) bez wyraźnej prośby.
10. **Wygląd z bloków.** Nowe strony i sekcje buduj z bloków opisanych w `WYGLAD.md` (podgląd na `/wzornik/`), w nowych regułach kolory, rozmiary i odstępy tylko ze zmiennych CSS. Reguły i HTML kopiowane z istniejących stron przenoś znak w znak, bez „poprawiania”. Nowy blok, który ma stać na więcej niż jednej stronie, dodaj jako komponent w `src/components/bloki/` ze stylami w `public/css/04-bloki.css` i dopisz go do `WYGLAD.md` i wzornika.

11. **Nie wymyślaj faktów.** Liczby, nazwy klientów, parametry urządzeń, terminy i obietnice bierz tylko z prośby albo z istniejącej treści strony. Jeśli blok wymaga tekstu, którego prośba nie podaje (np. `opis`, `kiedy`, `uwaga` w `Rozwiazanie`, opis strony dla Google), napisz go ostrożnie z tego, co wiesz, dopisz na końcu `[DO POTWIERDZENIA]` i wymień te miejsca w opisie PR.
12. **„Zbuduj jak strona X”** znaczy: weź układ i bloki ze strony X. Jeśli prośba wymienia sekcje, buduj tylko wymienione, a pozostałe sekcje strony X pomiń i napisz o tym w opisie PR.
13. **Jedna zmiana naraz.** Nie poprawiaj „przy okazji” rzeczy obok: literówek, wyglądu, kolejności, kodu. Jeśli widzisz błąd poza zakresem prośby, napisz o nim w opisie PR.

## Najczęstsze zlecenia

| Zlecenie | Gdzie i jak |
| --- | --- |
| Telefon albo e-mail firmy | Dwa miejsca, zmieniaj oba. (1) `src/components/Stopka.astro`, kolumna „Kontakt”: dwa wpisy `[DO UZUPEŁNIENIA]`, pierwszy to telefon, drugi to e-mail. Podmień cały `<span class="site-footer__text">` na link: `<a href="tel:+48123456789" class="site-footer__link">+48 123 456 789</a>` albo `<a href="mailto:adres@aurema.pl" class="site-footer__link">adres@aurema.pl</a>` (klasę skopiuj z linku w sąsiedniej kolumnie stopki). (2) `src/pages/kontakt.astro`, sekcja `channels`: wiersze z etykietą „Telefon” i „E-mail”, tu podmień sam tekst `[DO UZUPEŁNIENIA]` w `<span class="channels__value">`. Jeśli prośba mówi tylko o stopce, zmień oba miejsca i napisz o tym w opisie PR |
| Adres albo dane firmy | Adres stoi w trzech miejscach: w stopce dwa razy (`src/components/Stopka.astro`, kolumna „Kontakt” i linia rejestrowa na dole) oraz na `/kontakt/` (`src/pages/kontakt.astro`, wiersz „Adres”, w innej kolejności słów). Zmieniaj wszystkie trzy. KRS, NIP i REGON są w linii rejestrowej stopki i w wierszu „Dane spółki” na `/kontakt/` |
| Zmiana tekstu na stronie | Wyszukaj dokładny fragment tekstu w `src/pages/` i `src/components/`. Zmień tylko ten tekst. Jeśli ten sam tekst jest w kilku miejscach, zapytaj, czy zmienić wszystkie |
| „Tytuł na górze strony” | To widoczny nagłówek `<h1>` w treści albo prop `tytul` w `NaglowekPodstrony` / `NaglowekTechnologii`. Tytuł w karcie przeglądarki i w Google to osobne pole `strona.tytul`: zmieniaj je tylko wtedy, gdy prośba o tym mówi, i napisz w PR, którego tytułu dotyczyła zmiana |
| Nowa realizacja | `src/pages/realizacje.astro`: skopiuj sąsiedni `<Realizacja ... />`, wstaw na końcu pierwszej listy `<ul class="stories">` (pierwsza pozycja listy jest zawsze duża, więc nie wstawiaj na górę bez prośby), dopisz link w `<ul class="case-links">` w tej samej kolejności. Szczegóły: `WYGLAD.md`, część 2 |
| Nowe pytanie w FAQ | `src/pages/index.astro`, sekcja `class="faq"`: skopiuj jeden `<details class="faq-item">` bez atrybutu `open` i wstaw na końcu `<div class="faq__list">`. Otwarte na starcie (`open`) zostaje tylko pierwsze pytanie |
| Zamiana zdjęcia | Nowy plik `.webp` w `public/media/<rok>/<miesiąc>/`, w `<img>` podmień `src`, `alt`, `width`, `height` i usuń `srcset` z `sizes` (zasada 3). Starego pliku nie usuwaj, jeśli używa go inna strona. Jeśli strona nie ma zdjęcia w miejscu, o którym mowa (np. `/kontakt/` nie ma żadnego), zapytaj, zamiast dodawać nową sekcję |
| Nowy plik do pobrania | Plik do `public/media/<rok>/<miesiąc>/`, potem kopia sąsiedniego wiersza listy na `/materialy-do-pobrania/` (`src/pages/materialy-do-pobrania.astro`) |
| Nowa podstrona | `WYGLAD.md`, część 3 „Nowa podstrona krok po kroku” |
| Link w menu albo stopce | `src/components/Naglowek.astro`, `src/components/Stopka.astro`: skopiuj sąsiedni wpis. W stopce strona oferty idzie do kolumny „Oferta”, strona o firmie do „Aurema” |
| Opis strony dla Google | pole `opis` w obiekcie `strona` na górze pliku strony, jedno zdanie do około 155 znaków. Trzy strony mają dziś pusty opis: `/realizacje/`, `/materialy-do-pobrania/`, `/technologia/` |
| Klucz formularza | `src/dane/formularze.json`, pole `kluczWeb3Forms` (patrz „Formularze”) |

Słownik zleceń: „pomarańczowe wezwanie na dole strony” to `WezwanieKoncowe`; „ciemny pasek z przyciskiem w środku strony” to `.cta-band`; „słońce na górze” to scena w `NaglowekPodstrony`; „paski pod zdjęciem” to ramka `stripes`; „menu” to `Naglowek.astro`.

## Kolejność stylów

`src/layouts/Uklad.astro` ładuje style zawsze w tej samej kolejności i od niej zależy wygląd: `00-*`, `01`, `02`, `03-reset`, `04-etch-baza` (nagłówek, menu), `04-bloki` (bloki wspólne), styl strony z `public/css/strony/` (prop `css`, tylko gdy strona ma własne style), `04-etch-stopka`, potem `05` … `14`. Nie przestawiaj plików ani reguł w `04-bloki.css`. Styl jednej strony zmieniaj tylko w jej pliku w `public/css/strony/`.

## Sprawdzenie przed PR

```bash
npm ci
npm run format
npm run sprawdz
```

`npm run format` formatuje pliki `.astro`. `npm run sprawdz` buduje stronę do `dist/` (katalog jest w `.gitignore`, nie dodawaj go do PR) i uruchamia kontrolę `scripts/sprawdz.mjs`: linki i kotwice, pliki zdjęć, `alt`, tytuł, jeden `<h1>`, pozostałości składni. Linie `BŁĄD` trzeba naprawić przed PR, bo ta sama kontrola zatrzyma publikację. Linie `UWAGA` to informacje: nowe uwagi wymień w opisie PR, istniejących nie naprawiaj bez prośby. `npm ci` instaluje zależności; jeśli katalog `node_modules` już jest (środowisko zainstalowało je przy starcie) albo nie masz dostępu do sieci, pomiń ten krok. Wymagany Node 22.23.4 lub nowszy (zalecany 24, patrz `.nvmrc`). Jeśli `node -v` pokazuje starszą wersję, a jest `nvm`, uruchom `nvm install` w katalogu repo (czyta `.nvmrc`). Jeśli się nie da, przerwij i napisz o tym, zamiast obchodzić wymaganie. Podgląd lokalny: `npm run dev`, potem http://localhost:4321.

Jeśli nie masz przeglądarki, nie pisz, że wygląd jest sprawdzony. Zrzuty przed i po zrobi automat w komentarzu do PR.

## Opis PR

Pisz po polsku, dla osoby nietechnicznej, bez nazw plików w pierwszych zdaniach. Wzór:

```
## Co się zmieni na stronie
(1-3 zdania zwykłym językiem: co i na której stronie)

## Gdzie to zobaczyć
(adresy stron, np. /kontakt/; w komentarzu „Podgląd zmian na stronie” będą zrzuty przed i po)

## Do potwierdzenia
(teksty i dane, które napisałem sam, oznaczone [DO POTWIERDZENIA]; albo „nic”)

## Czego nie zrobiłem
(części prośby, których nie dało się wykonać, i dlaczego; pytania; albo „wszystko zrobione”)

## Dla technicznych
(zmienione pliki, wynik npm run sprawdz)
```

## Formularze

Wysyłają przez [Web3Forms](https://web3forms.com) (obsługuje `public/js/formularze.js`). Klucz `kluczWeb3Forms` w `src/dane/formularze.json` jest publiczny z założenia. Wiadomości trafiają na skrzynkę, dla której klucz założono. Pusty klucz oznacza, że formularz pokazuje komunikat „nie jest jeszcze podłączony”.

## Czego tu nie ma (celowo)

- Pojedyncze strony realizacji i materiałów: w WordPressie były puste, treść jest na listach `/realizacje/` i `/materialy-do-pobrania/`.
- Bloga i wpisów: sekcja „Co nowego” na `/spolecznosc/` jest pusta tak jak w oryginale.
