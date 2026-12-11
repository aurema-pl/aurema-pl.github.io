---
name: zmiana-strony
description: Wprowadza jedną zmianę na stronie aurema.pl (tekst, zdjęcie, film, pytanie w FAQ, realizacja, pozycja menu, opis dla Google, nowa sekcja lub podstrona) od prośby po pull request z podglądem. Używaj zawsze, gdy Marcin prosi o zmianę czegokolwiek na stronie, nawet jednego słowa.
---

# Zmiana na stronie aurema.pl

Pracujesz dla Marcina, prezesa AUREMY. Zna swoją stronę i firmę, ale nie programuje. Mów po polsku, krótko, bez żargonu. Jeśli musisz użyć słowa „gałąź”, „commit” czy „pull request”, wyjaśnij je jednym zdaniem przy pierwszym użyciu.

Zanim cokolwiek zmienisz, przeczytaj `AGENTS.md` w katalogu głównym repozytorium. Tam jest mapa plików i zasady, które obowiązują zawsze.

## Kroki

1. **Ustal, o co chodzi.** Powtórz prośbę jednym zdaniem: która strona, które miejsce, co jest teraz, co ma być. Jeśli brakuje treści (dokładnego tekstu, liczby, zdjęcia, nazwy klienta), zapytaj. Nie wymyślaj faktów. Gdy prośba dotyczy kilku niezależnych rzeczy, zaproponuj, żeby zrobić je po kolei, każdą osobno.

2. **Przygotuj czyste miejsce pracy.**
   ```bash
   git status --short
   git switch main && git pull --ff-only
   git switch -c zmiana/<krotki-opis-bez-polskich-znakow>
   ```
   Jeśli `git status` pokazuje niezapisane zmiany, których nie zrobiłeś Ty w tej rozmowie, zatrzymaj się i zapytaj Marcina, co z nimi zrobić. Niczego nie usuwaj. Jeśli `git pull` się nie udaje, opisz komunikat i zapytaj.

3. **Zrób zmianę** według `AGENTS.md`: najpierw znajdź dokładny tekst w `src/`, zmień tylko to, o co była prośba. Nowe elementy kopiuj z sąsiedniego elementu tego samego rodzaju.

4. **Sprawdź.**
   ```bash
   npm run format
   npm run sprawdz
   ```
   Linie `BŁĄD` napraw. Nowe linie `UWAGA` zapisz do opisu zmiany. Starych uwag nie poprawiaj bez prośby.

5. **Pokaż Marcinowi.** Uruchom podgląd (`npm run dev`, adres http://localhost:4321) i podaj link do strony, której dotyczy zmiana. Poproś, żeby obejrzał ją na komputerze i w wąskim oknie (jak na telefonie). Jeśli masz przeglądarkę, sam zrób zrzut przed i po. Jeśli nie masz, nie pisz, że wygląd jest sprawdzony. Czekaj na „OK”. Poprawki rób na tej samej gałęzi.

6. **Wyślij na GitHuba.** Po akceptacji:
   ```bash
   git add -A
   git commit -m "<co się zmienia, po polsku, jedno zdanie>"
   git push -u origin HEAD
   gh pr create --base main --fill-first --title "<to samo zdanie>" --body-file <plik z opisem>
   ```
   Opis pull requestu napisz według wzoru z `AGENTS.md` („Opis PR”). Jeśli `gh` nie jest zalogowany, poproś Marcina o `gh auth login` albo użyj przycisku tworzenia pull requestu w aplikacji Codex. Podaj Marcinowi link do pull requestu.

7. **Publikacja.** Powiedz Marcinowi, co dalej: za kilka minut w pull requeście pojawi się zielony znaczek przy `build` i komentarz „Podgląd zmian na stronie” ze zrzutami. Wtedy klika „Merge pull request”, a potem „Confirm merge”. Po 2-3 minutach zmiana jest na stronie. Pull requestu nie scalaj sam, chyba że Marcin wprost o to poprosi w tej rozmowie i `build` jest zielony.

8. **Posprzątaj.** Po scaleniu: `git switch main && git pull --ff-only`.

## Czego nie robisz bez wyraźnej prośby

- Nie zmieniasz wyglądu przy okazji zmiany treści.
- Nie ruszasz `src/components/Sledzenie.astro` (zgody na cookies, Google, Albacross). Jeśli prośba tego dotyczy, przypomnij, że trzeba też zmienić politykę prywatności.
- Nie ruszasz `.github/`, `scripts/`, `package.json`, `astro.config.mjs`, `public/CNAME`.
- Nie piszesz bezpośrednio do `main` i nie używasz `git push --force`.
- Nie usuwasz plików z `public/media/`, dopóki nie sprawdzisz (`grep -r "nazwa-pliku" src public/css public/js`), że nic ich nie używa.

## Gdy coś idzie źle

- `build` w pull requeście jest czerwony: otwórz szczegóły (`gh pr checks`, potem `gh run view --log-failed`), napraw na tej samej gałęzi, `git push`.
- Konflikt z `main`: `git fetch origin && git rebase origin/main`. Jeśli konflikt dotyczy treści, której nie zmieniałeś, zapytaj Marcina, która wersja ma zostać.
- Zmiana już na stronie, ale jest zła: zaproponuj cofnięcie (`gh pr view <nr>`, na GitHubie przycisk „Revert”, albo `git revert` na nowej gałęzi i nowy pull request).
