# AUREMA – strona aurema.pl (instrukcja dla agentów, np. Codex)

Statyczna strona firmy AUREMA (automatyzacja magazynowa) w [Astro](https://astro.build). Bez CMS: cała treść jest w plikach w tym repozytorium. Strona jest przeniesiona 1:1 z WordPressa (kreator Etch) w stanie z 11.12.2026. Po scaleniu zmian do `main` GitHub Actions sam ją buduje i publikuje na GitHub Pages. Adres dziś: https://aurema-pl.github.io/, docelowo `aurema.pl` (przełączenie opisuje skill `domena-aurema-pl`).

Zmiany zleca Marcin, prezes AUREMY. Zna firmę i swoją stronę, ale nie programuje. Pracuje w aplikacji Codex na swoim komputerze. Zrób dokładnie to, o co prosi, nic więcej. Gdy prośba jest niejasna albo brakuje danych, zapytaj, zamiast zgadywać. Rozmawiaj po polsku.

## Skille w tym repozytorium

- `.agents/skills/zmiana-strony/` – każda zmiana na stronie, od prośby po pull request. Używaj zawsze.
- `.agents/skills/domena-aurema-pl/` – przełączenie domeny aurema.pl, DNS w OVH, sprawdzenie automatycznej publikacji.

## Jak zmiana trafia na stronę

1. Zmiana powstaje na osobnej gałęzi. Nigdy nie zapisujesz wprost do `main` (reguła na GitHubie i tak to blokuje).
2. Marcin ogląda ją lokalnie: `npm run dev`, http://localhost:4321.
3. Po jego akceptacji: commit, push, pull request do `main` z opisem po polsku (wzór niżej).
4. GitHub Actions buduje i sprawdza stronę (zadanie `build`) oraz dodaje komentarz „Podgląd zmian na stronie” ze zrzutami przed i po.
5. Marcin klika „Merge pull request”. Ty nie scalasz, chyba że wprost o to poprosi i `build` jest zielony.
6. Po scaleniu strona publikuje się sama w 2-3 minuty.

Jedno zlecenie to jeden pull request.

## Gdzie co jest

| Co | Plik |
| --- | --- |
| Treść podstron | `src/pages/*.astro`; adres = ścieżka pliku, np. `src/pages/technologia/transport.astro` → `/technologia/transport/` |
| Tytuł i opis strony dla Google | obiekt `strona` na górze pliku strony (`tytul`, `opis`) |
| Menu, telefon i e-mail w nagłówku | `src/components/Naglowek.astro` (jedno menu; na telefonie zwija je skrypt) |
| Stopka (linki, kontakt, dane spółki) | `src/components/Stopka.astro` |
| Formularz kontaktowy | `src/components/FormularzKontakt.astro`, ustawienia `src/dane/formularze.json`, wysyłka `public/js/formularze.js` |
| Zgody na cookies, Google Tag Manager (GA4, Google Ads), Albacross | `src/components/Sledzenie.astro` (identyfikatory na górze pliku) |
| Wspólny `<head>`, kolejność stylów i skryptów | `src/layouts/Uklad.astro` |
| Zdjęcia, filmy, PDF-y | `public/media/RRRR/MM/` (w HTML adres zaczyna się od `/media/`). Pliki z wymiarami w nazwie (`-300x169.png`) to mniejsze wersje do `srcset`, nie osobne zdjęcia |
| Wygląd wspólny | `public/css/*.css` |
| Wygląd jednej strony | `public/css/strony/<strona>.css` |
| Animacje i interakcje stron | `public/js/*.js` (lista na stronę w polu `skrypty` obiektu `strona`) |
| Zasady wyglądu, kolory, budowa nowej sekcji | `WYGLAD.md` |
| Instrukcja dla Marcina | `JAK-ZMIENIAC-STRONE.md` (nie zmieniaj bez prośby) |
| Kontrola zbudowanej strony | `scripts/sprawdz.mjs` (`npm test`) |
| Publikacja i zrzuty w pull requeście | `.github/workflows/strona.yml`, `.github/workflows/podglad.yml`, `scripts/podglad.mjs` (nie zmieniaj bez wyraźnej prośby) |

Strony: `/` (główna), `/w-czym-mozemy-pomoc/` (w menu „Jak działamy”), `/o-nas/`, `/kontakt/`, `/polityka-prywatnosci/` (też link „Cookies” w stopce), `/technologia/` i cztery podstrony (`skladowanie`, `transport`, `kompletacja`, `oprogramowanie`), `/realizacje/`, `/materialy-do-pobrania/`.

## Zasady

1. **Zmieniaj tekst, nie strukturę.** HTML pochodzi z kreatora Etch, a wygląd zależy od klas (`class="hero__title"`) i atrybutów `data-etch-element`, `data-scene` itp. Nie usuwaj ich i nie zmieniaj nazw klas, chyba że prośba dotyczy wyglądu.
2. **Nowy element = kopia istniejącego.** Nową kartę, pytanie, osobę w zespole, realizację, pozycję listy dodawaj, kopiując sąsiedni element tego samego rodzaju i podmieniając treść.
3. **Zdjęcia** zapisuj w `public/media/<rok>/<miesiąc>/`, najlepiej `.webp` albo `.jpg` do 1600 px szerokości i do 500 KB. Każde `<img>` ma mieć `alt` po polsku oraz `width` i `height`. Kopiując `<img>` z `srcset`, a nie mając mniejszych wersji, usuń `srcset` i `sizes`, zostaw `src`. Filmy do 45 MB na plik (kontrola zatrzyma większe); lepiej mniej.
4. **Nawiasy klamrowe** `{` `}` w treści psują Astro. W tekście wpisz `&#123;` i `&#125;`.
5. **Linki wewnętrzne** piszemy jako `/kontakt/` (z ukośnikiem na końcu), bez `https://aurema.pl`.
6. **Polszczyzna**: półpauza `–` albo myślnik `-`, polskie cudzysłowy „…”, bez anglicyzmów, jeśli jest polskie słowo.
7. **Nie wymyślaj faktów.** Liczby, nazwy klientów, parametry urządzeń, terminy i obietnice tylko z prośby albo z istniejącej treści. Tekst dopisany od siebie oznacz `[DO POTWIERDZENIA]` i wymień w opisie pull requestu.
8. **Jedna zmiana naraz.** Nie poprawiaj „przy okazji” literówek, wyglądu ani kodu obok. Błąd poza zakresem prośby opisz w pull requeście.
9. Nie zmieniaj plików przeniesionych z frameworków WordPressa: `public/css/00-*`, `02-etch-domyslne.css`, `03-reset.css`, `11-automatic.css`, `12-*`, `13-*`, `public/js/menu*.js`, `public/js/albacross-loader.js`.
10. **Analityka i cookies.** Nie dodawaj zewnętrznych skryptów (liczniki, czaty, czcionki z Google, piksele) bez wyraźnej prośby. Każda zmiana w `Sledzenie.astro` (nowe albo usunięte narzędzie) wymaga też zmiany polityki prywatności; przypomnij o tym Marcinowi. Uwaga: polityka dziś nie wymienia Albacrossa, choć skrypt działa (tak było w WordPressie).
11. Nie dodawaj zależności npm bez prośby.

## Najczęstsze zlecenia

| Zlecenie | Gdzie i jak |
| --- | --- |
| Telefon albo e-mail firmy | Cztery miejsca, zmieniaj wszystkie: nagłówek (`Naglowek.astro`, linki `tel:` i `mailto:`), stopka (`Stopka.astro`), `/kontakt/` (`src/pages/kontakt.astro`) i polityka prywatności (`src/pages/polityka-prywatnosci.astro`, tylko e-mail). Szukaj: `grep -rn "601 506 969\|601506969\|kontakt@aurema.pl" src` |
| Adres albo dane spółki (KRS, NIP, REGON) | stopka (kolumna „Kontakt” i linia rejestrowa na dole), `/kontakt/`, polityka prywatności. Szukaj: `grep -rn "Dereniowa" src` |
| Zmiana tekstu | Wyszukaj dokładny fragment w `src/pages/` i `src/components/`. Zmień tylko ten tekst. Jeśli jest w kilku miejscach, zapytaj, czy zmienić wszystkie |
| Nowe pytanie w FAQ | `src/pages/index.astro`, sekcja `class="faq"`: skopiuj jeden `<details class="faq-item">` bez `open` i wstaw na końcu `<div class="faq__list">`. Otwarte na starcie (`open`) jest tylko pierwsze |
| Osoba w zespole | strona główna, sekcja `class="team"` (karta `<article class="team__card">`, zdjęcie kwadratowe 330 × 330 px), oraz `/o-nas/`, sekcja `class="about-team"`. Zapytaj, czy zmiana dotyczy obu miejsc |
| Wdrożenie / realizacja | `/realizacje/` (`src/pages/realizacje.astro`, sekcje `class="cases"`), karty na stronie głównej (sekcja `class="cases"`) i `/o-nas/` (sekcja `class="about-cases"`). Skopiuj sąsiednią kartę |
| Zamiana zdjęcia | nowy plik w `public/media/<rok>/<miesiąc>/`, w `<img>` podmień `src`, `alt`, `width`, `height`, usuń `srcset` i `sizes` (zasada 3). Starego pliku nie usuwaj, jeśli używa go inna strona |
| Nowy plik do pobrania | plik do `public/media/<rok>/<miesiąc>/`, kopia sąsiedniej pozycji na `/materialy-do-pobrania/` |
| Link w menu albo stopce | `Naglowek.astro` / `Stopka.astro`: skopiuj sąsiedni wpis |
| Opis strony dla Google | pole `opis` w obiekcie `strona`, jedno zdanie do ok. 155 znaków. Puste dziś: `/technologia/`, `/realizacje/`, `/materialy-do-pobrania/` |
| Nowa sekcja albo podstrona | `WYGLAD.md`, część „Nowa sekcja” i „Nowa podstrona” |
| Klucz formularza | `src/dane/formularze.json`, pole `kluczWeb3Forms` (patrz „Formularz”) |

## Kolejność stylów

`src/layouts/Uklad.astro` ładuje style zawsze w tej samej kolejności, od niej zależy wygląd: `00-*`, `01`, `02`, `03-reset`, `04-etch-baza` (nagłówek, menu), styl strony z `public/css/strony/` (prop `css`), `04-etch-stopka`, potem `05` … `14`. Nie przestawiaj plików. Styl jednej strony zmieniaj tylko w jej pliku w `public/css/strony/`.

## Sprawdzenie przed pull requestem

```bash
npm ci          # tylko gdy nie ma node_modules albo zmienił się package-lock.json
npm run format
npm run sprawdz
```

`npm run sprawdz` buduje stronę do `dist/` (jest w `.gitignore`) i uruchamia `scripts/sprawdz.mjs`: linki i kotwice, pliki zdjęć, `alt`, tytuł, `<h1>`, rozmiary plików, pozostałości składni. Linie `BŁĄD` trzeba naprawić, bo ta sama kontrola zatrzyma publikację. Linie `UWAGA` to informacje: nowe wymień w opisie pull requestu, starych nie naprawiaj bez prośby (7 uwag przyszło z WordPressa: puste opisy trzech stron, trzy zdjęcia bez wymiarów, polityka bez `<h1>`).

Wymagany Node 22.23.4 lub nowszy (zalecany 24, patrz `.nvmrc`). Jeśli `node -v` pokazuje starszą wersję, a jest `nvm`, uruchom `nvm install`. Podgląd: `npm run dev`, http://localhost:4321. Jeśli nie masz przeglądarki, nie pisz, że wygląd jest sprawdzony.

## Opis pull requestu

Po polsku, dla osoby nietechnicznej, bez nazw plików w pierwszych zdaniach:

```
## Co się zmieni na stronie
(1-3 zdania: co i na której stronie)

## Gdzie to zobaczyć
(adresy stron, np. /kontakt/; zrzuty przed i po pojawią się w komentarzu „Podgląd zmian na stronie”)

## Do potwierdzenia
(teksty oznaczone [DO POTWIERDZENIA]; albo „nic”)

## Czego nie zrobiłem
(części prośby, których nie dało się wykonać, i dlaczego; albo „wszystko zrobione”)

## Dla technicznych
(zmienione pliki, wynik npm run sprawdz)
```

## Formularz

Formularz kontaktowy na `/kontakt/` wysyła przez [Web3Forms](https://web3forms.com) (obsługuje `public/js/formularze.js`). Klucz `kluczWeb3Forms` w `src/dane/formularze.json` jest publiczny z założenia; wiadomości idą na skrzynkę, dla której go założono. Pusty klucz: formularz pokazuje komunikat, że nie jest jeszcze podłączony. Kalkulator na stronie głównej liczy w przeglądarce i niczego nie wysyła.

## Czego tu nie ma (celowo)

- Pojedynczych stron realizacji i materiałów: w WordPressie są puste, treść jest na listach `/realizacje/` i `/materialy-do-pobrania/`.
- Stron „Branże” i „Społeczność”: w WordPressie usunięte (404).
- Kanałów RSS, `wp-json`, panelu: strona nie ma CMS.
