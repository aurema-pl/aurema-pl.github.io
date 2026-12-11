# aurema.pl

Strona firmy AUREMA. Statyczna, bez CMS, zbudowana w Astro i publikowana na GitHub Pages.

- Adres dziś: https://aurema-pl.github.io/ (docelowo https://aurema.pl, patrz „Domena”).
- Cała treść jest w plikach tego repozytorium. Nie ma panelu ani bazy danych.

## Jak zmienić coś na stronie

Zmiany robi Codex (aplikacja na komputerze) według instrukcji w repozytorium: [AGENTS.md](AGENTS.md) i skille w `.agents/skills/` (`zmiana-strony`, `domena-aurema-pl`). Instrukcja krok po kroku dla Marcina, od instalacji po przełączenie domeny: [JAK-ZMIENIAC-STRONE.md](JAK-ZMIENIAC-STRONE.md).

W skrócie każda zmiana wygląda tak:

1. Opisujesz Codexowi, co zmienić. Codex robi zmianę i pokazuje podgląd na Twoim komputerze (`npm run dev`).
2. Po Twoim „OK” Codex otwiera na GitHubie pull request, czyli propozycję zmiany. Strona jeszcze się nie zmienia.
3. Po kilku minutach w pull requeście jest komentarz **„Podgląd zmian na stronie”** (zrzuty przed i po) oraz zielony znaczek przy `build`.
4. Klikasz **Merge pull request**, potem **Confirm merge**. Po 2-3 minutach zmiana jest na stronie.

Cofnięcie zmiany: w scalonym pull requeście przycisk **Revert** tworzy nowy pull request, który ją odwraca.

Skąd się wzięła ta strona: 11.12.2026 przeniesiona 1:1 z WordPressa (Etch) aurema.pl, 12 stron, z tymi samymi skryptami zgód i analityki (Cookiebot, Google Tag Manager, Albacross; `src/components/Sledzenie.astro`).

## Co dzieje się automatycznie

| Kiedy | Co | Gdzie to widać |
| --- | --- | --- |
| przy każdym pull requeście | budowa strony i kontrola (linki, zdjęcia, tytuły) | sprawdzenie `build` w pull requeście |
| przy każdym pull requeście | zrzuty stron przed i po, lista zmienionych stron | komentarz „Podgląd zmian na stronie” (sprawdzenia `zrzuty` i `komentarz`) |
| po scaleniu do `main` | budowa, kontrola, publikacja i sprawdzenie, czy pod adresem strony jest nowa wersja | zakładka *Actions*, workflow „Strona” |

Jeśli `build` jest czerwony, nie scalaj. Napisz Codexowi: „Sprawdzenie build nie przeszło, popraw”.

## Dla osób technicznych

Instrukcja dla agentów: [AGENTS.md](AGENTS.md). Zasady wyglądu: [WYGLAD.md](WYGLAD.md).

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
