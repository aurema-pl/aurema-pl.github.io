# Jak samodzielnie zmieniać stronę AUREMA (Codex na komputerze)

Instrukcja dla Marcina. Nie trzeba umieć programować. Zmiany opisujesz Codexowi zwykłym językiem, on je robi, pokazuje Ci podgląd na Twoim komputerze, a po Twoim „OK” wysyła na GitHuba. Ty klikasz jeden przycisk i po 2-3 minutach zmiana jest na stronie.

Stan na grudzień 2026. Wygląd aplikacji i nazwy przycisków mogą się zmienić; liczy się cel kroku. Gdy coś wygląda inaczej, zrób zrzut ekranu i wklej go Codexowi z pytaniem „co mam teraz kliknąć?”.

## Słowniczek (pięć słów)

- **repozytorium**: folder z plikami strony na GitHubie, z pełną historią zmian. Nasze: `aurema-pl/aurema-pl.github.io`.
- **gałąź**: robocza kopia, na której Codex robi zmianę, żeby nie ruszać strony, zanim ją zatwierdzisz.
- **pull request**: propozycja zmiany na GitHubie. Dopóki jej nie zatwierdzisz, strona się nie zmienia.
- **build**: automatyczne sprawdzenie, czy strona po zmianie się składa i nie ma zepsutych linków ani zdjęć.
- **merge**: zatwierdzenie propozycji. Po nim strona publikuje się sama.

## Część 1. Przygotowanie (raz, ok. 30 minut)

### 1. Konta

1. **GitHub**: załóż darmowe konto na https://github.com (albo użyj istniejącego). Swoją nazwę użytkownika wyślij Wojtkowi.
2. **Zaproszenie**: Wojtek zaprosi Cię do organizacji `aurema-pl` jako właściciela (Owner). Zaproszenie przyjdzie mailem; kliknij w nim „Join”. Jako właściciel możesz też sam zmieniać ustawienia strony i domeny (część 4).
3. **ChatGPT z Codexem**: plan Plus albo wyższy (Pro, Business). Plany Free i Go mogą mieć Codexa w ograniczonym zakresie.

### 2. Aplikacja Codex

1. Pobierz aplikację Codex na Maca ze strony https://openai.com/codex i zainstaluj ją jak każdy program.
2. Uruchom ją i zaloguj się kontem ChatGPT.
3. W Finderze utwórz pusty folder, np. `Dokumenty/aurema-strona`.
4. W Codexie dodaj ten folder jako projekt (przycisk w rodzaju „Add project” / „Open folder”) i otwórz w nim nową rozmowę (wątek).

### 3. Pierwsze polecenie dla Codexa

Wklej Codexowi ten tekst w całości:

````text
Przygotuj ten komputer do zmieniania strony firmy AUREMA. Nie jestem programistą: mów po polsku, krótko, jeden krok naraz, a gdy coś muszę zrobić sam (np. zalogować się, wpisać hasło do komputera), powiedz dokładnie co i poczekaj.

1. Sprawdź, czy są: git, Node.js w wersji 24 (albo co najmniej 22.23.4) i GitHub CLI (gh). Czego brakuje, zainstaluj albo przeprowadź mnie przez instalację (na Macu: narzędzia Xcode Command Line Tools dla gita, Node 24 z nodejs.org albo przez nvm, gh z cli.github.com albo przez Homebrew).
2. Zaloguj gh do mojego konta GitHub: uruchom "gh auth login" (GitHub.com, HTTPS, logowanie przez przeglądarkę) i powiedz mi, jaki kod wpisać w przeglądarce. Potem "gh auth setup-git".
3. Sklonuj repozytorium https://github.com/aurema-pl/aurema-pl.github.io do tego folderu (git clone ... .), uruchom npm ci i npm run sprawdz. Wynik ma kończyć się "Błędy: 0".
4. Przeczytaj AGENTS.md i powiedz mi w trzech zdaniach, jak będziemy razem zmieniać stronę. Wymień skille, które znalazłeś w folderze .agents/skills.
5. Uruchom podgląd (npm run dev) i daj mi link do strony na moim komputerze.

Niczego nie zmieniaj w plikach strony i nie wysyłaj niczego na GitHuba.
````

Gotowe, gdy widzisz stronę AUREMY pod adresem `http://localhost:4321` i Codex wymienił dwa skille: `zmiana-strony` i `domena-aurema-pl`. Jeśli Codex pyta o zgodę na uruchomienie polecenia (np. instalację), czytaj, co chce zrobić; przy instalacji narzędzi z listy wyżej zgoda jest w porządku.

## Część 2. Każda zmiana na stronie

### Zlecenie

Otwórz projekt `aurema-strona` w Codexie i nową rozmowę. Napisz, co zmienić, według wzoru:

```text
Użyj skilla zmiana-strony.
Co zmienić: (jedno, dwa zdania)
Gdzie: (strona, np. „O nas”, i tekst, który jest tam teraz)
Nowa treść: „(dokładny tekst)”
```

Zdjęcie: przeciągnij plik do okna rozmowy i napisz jednym zdaniem, co na nim widać (to będzie opis zdjęcia dla Google i osób niewidomych).

Przykłady:

- „Na stronie Kontakt zmień »Odpowiemy w ciągu jednego dnia roboczego« na »Odpowiemy w ciągu dwóch dni roboczych«.”
- „Na stronie głównej w pytaniach dodaj na końcu pytanie »Ile trwa wdrożenie?« z odpowiedzią »…«.”
- „Na stronie O nas podmień zdjęcie zespołu na to w załączniku. Na zdjęciu: trzy osoby przy magazynie Effimat.”
- „Uzupełnij opis dla Google na stronie Realizacje: »…«.”

Jedna zmiana = jedna rozmowa. Kilka niezwiązanych rzeczy rób po kolei.

### Co dalej robi Codex, a co Ty

1. Codex dopytuje, jeśli czegoś brakuje. Odpowiadasz.
2. Codex robi zmianę i podaje link do podglądu (`http://localhost:4321/...`). Oglądasz stronę. Zwęź okno przeglądarki, żeby zobaczyć wersję na telefon.
3. Jeśli coś nie tak, piszesz poprawkę w tej samej rozmowie („tytuł jest za długi, skróć do…”).
4. Gdy jest dobrze, piszesz: **„OK, wyślij na GitHuba”**. Codex wysyła zmianę i podaje link do pull requestu.
5. Otwierasz link. Po 3-5 minutach na dole strony pull requestu przy **build** jest zielony znaczek, a w komentarzu „Podgląd zmian na stronie” zdjęcia stron przed i po zmianie.
6. Zatwierdzasz: **Merge pull request**, potem **Confirm merge**.
7. Po 2-3 minutach zmiana jest na stronie. Odśwież stronę (Cmd+Shift+R).
8. W Codexie napisz „Zmiana scalona, posprzątaj”. Codex wróci do aktualnej wersji strony.

### Ściąga

| Co widzisz | Co to znaczy | Co robisz |
| --- | --- | --- |
| zielony znaczek przy `build` | strona przeszła kontrolę | oglądasz podgląd i zatwierdzasz |
| czerwony krzyżyk przy `build` | coś jest zepsute | nie zatwierdzasz; piszesz Codexowi „build jest czerwony, popraw” |
| żółte kółko | sprawdzanie trwa | czekasz kilka minut |
| szary przycisk „Merge” | sprawdzanie trwa albo `build` jest czerwony | czekasz albo zlecasz poprawkę |
| „This branch has conflicts” | w międzyczasie zmieniło się coś innego | piszesz Codexowi „pull request ma konflikt, rozwiąż” |
| po zatwierdzeniu strona wygląda źle | zmiana była błędna | w tym pull requeście przycisk **Revert**, potem zatwierdzasz nowy pull request, który powstanie |

### Zasady bezpieczeństwa

- Nie zatwierdzaj zmiany z czerwonym `build` ani bez obejrzenia podglądu.
- Nie proś Codexa o zmiany w automatyce (foldery `.github` i `scripts`, pliki `package.json`, `astro.config.mjs`), chyba że wiesz, po co.
- Zgody na cookies, Google i Albacross siedzą w jednym pliku (`src/components/Sledzenie.astro`). Gdy dodajesz albo usuwasz narzędzie śledzące, zmień też politykę prywatności.
- Nikomu nie podawaj haseł. Codex ich nie potrzebuje; logujesz się sam w przeglądarce.

## Część 3. Automatyczna publikacja

Działa od początku i nic nie trzeba włączać. Każde zatwierdzenie (merge) do gałęzi `main` uruchamia na GitHubie workflow „Strona”: budowa, kontrola, publikacja, a na końcu sprawdzenie, czy pod adresem strony jest już nowa wersja. Postęp widać w repozytorium w zakładce **Actions**.

Zabezpieczenia, które już są ustawione:

- na `main` nie da się nic wpisać z pominięciem pull requestu, a pull request bez zielonego `build` nie da się zatwierdzić (reguła w *Settings → Rules*),
- po zatwierdzeniu gałąź robocza usuwa się sama.

Jeśli kiedyś zmiana nie pojawi się na stronie po 10 minutach, napisz Codexowi: „Użyj skilla domena-aurema-pl i sprawdź, czy publikacja po scaleniu działa”.

## Część 4. Przełączenie domeny aurema.pl na nową stronę

Dziś aurema.pl pokazuje WordPress, a nowa strona jest pod https://aurema-pl.github.io/. Przełączenie robisz raz, gdy nowa strona jest taka, jak chcesz. Codex przeprowadzi Cię przez to krok po kroku:

```text
Użyj skilla domena-aurema-pl. Chcę przełączyć domenę aurema.pl na stronę z GitHuba. Najpierw sprawdź obecne ustawienia i zapisz kopię rekordów DNS.
```

W skrócie, co się stanie:

1. Codex zapisze obecne ustawienia DNS (żeby dało się wrócić) i sprawdzi, że DNS jest w OVH.
2. Na GitHubie potwierdzisz, że domena jest Wasza (organizacja `aurema-pl` → *Settings → Pages → Add a domain*, w OVH jeden rekord TXT).
3. W panelu OVH (*Web Cloud → Nazwy domen → aurema.pl → Strefa DNS*) zamienisz rekordy strony:

   | Rekord | Subdomena | Wartość |
   | --- | --- | --- |
   | A | (pusta) | `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` (cztery rekordy) |
   | AAAA | (pusta) | `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153` |
   | CNAME | `www` | `aurema-pl.github.io.` |

   Stare rekordy A/AAAA strony usuwasz. **Rekordów poczty nie ruszasz** (MX, TXT, `autodiscover`, `selector1._domainkey`, `selector2._domainkey`): poczta aurema.pl działa na Microsoft 365 i musi działać dalej.
4. W repozytorium: *Settings → Pages → Custom domain* → `aurema.pl` → *Save*, a gdy GitHub wystawi certyfikat (od kilku minut do doby), zaznaczasz *Enforce HTTPS*.
5. Codex sprawdzi, że https://aurema.pl pokazuje nową stronę, że poczta działa (wyślij i odbierz maila testowego) i że pojawia się baner cookies.

Banner Cookiebota pokazuje się tylko na aurema.pl (tak jest skonfigurowany), więc na adresie aurema-pl.github.io go nie widać. To normalne.

WordPress zostaje na starym hostingu jako kopia. Wyłącz go najwcześniej tydzień po przełączeniu.

## Część 5. Rzeczy do załatwienia

- **Formularz kontaktowy**: żeby wysyłał wiadomości, potrzebny jest darmowy klucz z https://web3forms.com założony na adres, na który mają przychodzić zgłoszenia (np. kontakt@aurema.pl). Klucz podaj Codexowi: „wpisz klucz Web3Forms: …”. Do tego czasu formularz pokazuje komunikat, że nie jest jeszcze podłączony.
- **Polityka prywatności nie wymienia Albacrossa**, a skrypt Albacross działa na stronie (tak było już w WordPressie). Warto dopisać go do polityki albo wyłączyć.
- **Opisy dla Google** są puste na stronach Technologia, Realizacje i Materiały do pobrania.
