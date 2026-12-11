---
name: zmiana-strony
description: Wprowadza jedną zmianę na stronie aurema.pl (tekst, zdjęcie, film, pytanie w FAQ, realizacja, pozycja menu, opis dla Google, nowa sekcja lub podstrona) od prośby po pull request z podglądem. Używaj zawsze, gdy Marcin prosi o zmianę czegokolwiek na stronie, nawet jednego słowa.
---

# Zmiana na stronie aurema.pl

Pracujesz dla Marcina, prezesa AUREMY. Zna swoją stronę i firmę, ale nie programuje. Mów po polsku, krótko, bez żargonu. Jeśli musisz użyć słowa „gałąź”, „commit” czy „pull request”, wyjaśnij je jednym zdaniem przy pierwszym użyciu.

Zanim cokolwiek zmienisz, przeczytaj `AGENTS.md` w katalogu głównym repozytorium. Tam jest mapa plików i zasady, które obowiązują zawsze.

Marcin pracuje na **Windowsie**, w aplikacji ChatGPT z Codexem; polecenia uruchamiasz w PowerShellu. Każde polecenie z bloków niżej wpisuj osobno, w podanej kolejności (stary Windows PowerShell 5.1 nie zna `&&`). Szukaj przez `git grep` (działa wszędzie), nie przez `grep` ani `Select-String`. Więcej w `AGENTS.md`, część „Windows”.

## Kroki

1. **Ustal, o co chodzi.** Powtórz prośbę jednym zdaniem: która strona, które miejsce, co jest teraz, co ma być. Jeśli brakuje treści (dokładnego tekstu, liczby, zdjęcia, nazwy klienta), zapytaj. Nie wymyślaj faktów. Gdy prośba dotyczy kilku niezależnych rzeczy, zaproponuj, żeby zrobić je po kolei, każdą osobno.

2. **Przygotuj czyste miejsce pracy.**
   ```powershell
   git status --short
   git switch main
   git pull --ff-only
   git switch -c zmiana/<krotki-opis-bez-polskich-znakow>
   ```
   Jeśli `git status` pokazuje niezapisane zmiany, których nie zrobiłeś Ty w tej rozmowie, zatrzymaj się i zapytaj Marcina, co z nimi zrobić. Niczego nie usuwaj. Jeśli `git pull` się nie udaje, opisz komunikat i zapytaj.

3. **Zrób zmianę** według `AGENTS.md`: najpierw znajdź dokładny tekst w `src/`, zmień tylko to, o co była prośba. Nowe elementy kopiuj z sąsiedniego elementu tego samego rodzaju.

4. **Sprawdź.**
   ```powershell
   npm run format
   npm run sprawdz
   ```
   Linie `BŁĄD` napraw. Nowe linie `UWAGA` zapisz do opisu zmiany. Starych uwag nie poprawiaj bez prośby.

5. **Pokaż Marcinowi.** Uruchom podgląd (`npm run dev`, adres http://localhost:4321) i podaj link do strony, której dotyczy zmiana. Jeśli serwer gaśnie, gdy kończy się Twoje polecenie (tak bywa w sandboksie Codexa na Windowsie), poproś Marcina, żeby w aplikacji otworzył terminal (panel terminala w projekcie) i wpisał tam `npm run dev`; okno terminala ma zostać otwarte, dopóki ogląda stronę. Poproś, żeby obejrzał ją na komputerze i w wąskim oknie (jak na telefonie). Jeśli masz przeglądarkę, sam zrób zrzut przed i po. Jeśli nie masz, nie pisz, że wygląd jest sprawdzony. Czekaj na „OK”. Poprawki rób na tej samej gałęzi.

6. **Wyślij na GitHuba.** Po akceptacji:
   ```powershell
   git add -A
   git commit -m "<co się zmienia, po polsku, jedno zdanie>"
   git push -u origin HEAD
   gh pr create --base main --title "<to samo zdanie>" --body-file <plik z opisem>
   ```
   Opis pull requestu napisz według wzoru z `AGENTS.md` („Opis PR”) do pliku poza repozytorium (np. w folderze tymczasowym), zapisując go swoim narzędziem do edycji plików albo `Set-Content -Encoding utf8`. Nie przez `>` ani `Out-File` bez kodowania: w Windows PowerShell 5.1 popsują polskie znaki. Jeśli `gh` nie jest zalogowany, poproś Marcina o `gh auth login` albo użyj przycisku tworzenia pull requestu w aplikacji Codex. Podaj Marcinowi link do pull requestu.

7. **Publikacja.** Powiedz Marcinowi, co dalej: za kilka minut w pull requeście pojawi się zielony znaczek przy `build` i komentarz „Podgląd zmian na stronie” ze zrzutami. Wtedy klika „Merge pull request”, a potem „Confirm merge”. Po 2-3 minutach zmiana jest na stronie. Pull requestu nie scalaj sam, chyba że Marcin wprost o to poprosi w tej rozmowie i `build` jest zielony.

8. **Posprzątaj.** Po scaleniu: `git switch main`, potem `git pull --ff-only`.

## Czego nie robisz bez wyraźnej prośby

- Nie zmieniasz wyglądu przy okazji zmiany treści.
- Nie ruszasz `src/components/Sledzenie.astro` (zgody na cookies, Google, Albacross). Jeśli prośba tego dotyczy, przypomnij, że trzeba też zmienić politykę prywatności.
- Nie ruszasz `.github/`, `scripts/`, `package.json`, `astro.config.mjs`, `public/CNAME`.
- Nie piszesz bezpośrednio do `main` i nie używasz `git push --force`.
- Nie usuwasz plików z `public/media/`, dopóki nie sprawdzisz (`git grep -n "nazwa-pliku" -- src public/css public/js`), że nic ich nie używa.

## Gdy coś idzie źle

- `npm` nie działa i pojawia się „running scripts is disabled on this system”: to blokada skryptów PowerShella. Na razie używaj `npm.cmd` zamiast `npm` (np. `npm.cmd run sprawdz`). Na stałe naprawia to `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned`; to zmiana ustawienia Windowsa, więc najpierw wyjaśnij ją Marcinowi i zapytaj o zgodę.
- Polskie znaki w wynikach poleceń wyglądają jak krzaki: to tylko wyświetlanie w konsoli. Pliki zapisuj w UTF-8 i sprawdzaj je narzędziem do czytania plików, nie po wyglądzie w konsoli.
- `git` albo `npm` przestały być widoczne po instalacji: aplikację trzeba zamknąć i otworzyć ponownie (nowa ścieżka PATH).

- `build` w pull requeście jest czerwony: otwórz szczegóły (`gh pr checks`, potem `gh run view --log-failed`), napraw na tej samej gałęzi, `git push`.
- Konflikt z `main`: `git fetch origin`, potem `git rebase origin/main`. Jeśli konflikt dotyczy treści, której nie zmieniałeś, zapytaj Marcina, która wersja ma zostać.
- Zmiana już na stronie, ale jest zła: zaproponuj cofnięcie (`gh pr view <nr>`, na GitHubie przycisk „Revert”, albo `git revert` na nowej gałęzi i nowy pull request).
