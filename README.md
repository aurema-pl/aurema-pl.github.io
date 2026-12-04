# aurema.pl

Strona firmy AUREMA. Statyczna, bez CMS, zbudowana w Astro i publikowana na GitHub Pages.

- Adres dziś: https://aurema-pl.github.io/ (docelowo https://aurema.pl, patrz „Domena”).
- Cała treść jest w plikach tego repozytorium. Nie ma panelu ani bazy danych.

## Jak zmienić coś na stronie (bez instalowania czegokolwiek)

Zmiany robi Codex, czyli agent w ChatGPT podłączony do tego repozytorium. Opisujesz zwykłym językiem, co ma się zmienić, a on przygotowuje zmianę.

Instrukcja krok po kroku dla osoby, która nigdy nie używała GitHuba ani Codexa, jest w pliku [JAK-ZMIENIAC-STRONE.md](JAK-ZMIENIAC-STRONE.md). W środku jest gotowy tekst do wklejenia do ChatGPT, który przeprowadzi Cię przez wszystko.

W skrócie każda zmiana wygląda tak:

1. Opisujesz Codexowi, co zmienić.
2. Codex otwiera na GitHubie „pull request”, czyli propozycję zmiany. Strona jeszcze się nie zmienia.
3. Po kilku minutach w pull requeście pojawia się komentarz **„Podgląd zmian na stronie”** ze zdjęciami stron przed zmianą i po zmianie oraz zielony znaczek przy sprawdzeniu `build`.
4. Jeśli wszystko wygląda dobrze, klikasz **Merge pull request**, potem **Confirm merge**.
5. Po 2-3 minutach zmiana jest na stronie.

Cofnięcie zmiany: w scalonym pull requeście przycisk **Revert** tworzy nowy pull request, który ją odwraca. Scalasz go tak samo.

## Co dzieje się automatycznie

| Kiedy | Co | Gdzie to widać |
| --- | --- | --- |
| przy każdym pull requeście | budowa strony i kontrola (linki, zdjęcia, tytuły) | sprawdzenie `build` w pull requeście |
| przy każdym pull requeście | zrzuty stron przed i po, lista zmienionych stron | komentarz „Podgląd zmian na stronie” (sprawdzenia `zrzuty` i `komentarz`) |
| po scaleniu do `main` | budowa, kontrola, publikacja i sprawdzenie, czy pod adresem strony jest nowa wersja | zakładka *Actions*, workflow „Strona” |

Jeśli `build` jest czerwony, nie scalaj. Napisz Codexowi: „Sprawdzenie build nie przeszło, popraw”.

## Dla osób technicznych

Instrukcja dla agentów: [AGENTS.md](AGENTS.md). Zasady wyglądu i katalog bloków: [WYGLAD.md](WYGLAD.md), podgląd bloków na stronie `/wzornik/`.

Podgląd na swoim komputerze (Node.js 24, patrz `.nvmrc`):

```bash
npm ci
npm run dev
```

i otwórz http://localhost:4321. Przed pull requestem:

```bash
npm run format
npm run sprawdz
```

`npm run sprawdz` buduje stronę i uruchamia kontrolę `scripts/sprawdz.mjs` (to samo robi GitHub Actions).

Pliki automatyki: `.github/workflows/strona.yml` (budowa, kontrola, publikacja), `.github/workflows/podglad.yml` i `scripts/podglad.mjs` (zrzuty przed i po w pull requeście; obrazki trzyma gałąź `podglady`, której nie trzeba ruszać). Zadanie `zrzuty` uruchamia kod z pull requestu i ma tylko prawo odczytu; komentarz i obrazki zapisuje osobne zadanie `komentarz`. Po publikacji workflow „Strona” porównuje plik `wersja.txt` na stronie z numerem scalonej zmiany.

### Ustawienia repozytorium (jednorazowo, właściciel)

- *Settings → Pages → Build and deployment → Source*: **GitHub Actions**.
- *Settings → Rules → Rulesets*: reguła dla `main`, która wymaga pull requestu i zielonego sprawdzenia `build` (0 wymaganych zatwierdzeń, żeby osoba zlecająca mogła scalić sama). Dzięki niej nie da się opublikować zepsutej strony. Bez tej reguły zasada „bez zielonego build nie scalamy” jest tylko umową.
- *Settings → General → Pull Requests*: włączone **Automatically delete head branches**, żeby po scaleniu nie zostawały stare gałęzie.
- *Settings → Actions → General → Workflow permissions*: nic nie trzeba zmieniać, pliki workflow same proszą o potrzebne uprawnienia.

### Domena

Strona jest gotowa na adres `aurema.pl` (`site` w `astro.config.mjs`). Przełączenie robi właściciel: w *Settings → Pages → Custom domain* wpisuje `aurema.pl`, a w DNS zmienia tylko rekordy A/CNAME dla strony. Rekordów poczty (MX, SPF, DKIM) nie rusza.

### Formularze

Formularze wysyłają przez Web3Forms. Dopóki pole `kluczWeb3Forms` w `src/dane/formularze.json` jest puste, formularz pokazuje komunikat, że nie jest jeszcze podłączony.
