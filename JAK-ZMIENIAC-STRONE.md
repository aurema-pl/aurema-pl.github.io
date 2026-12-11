# Jak samodzielnie zmieniać stronę AUREMA (Codex na Windowsie)

Instrukcja dla Marcina. Nie trzeba umieć programować. Zmiany opisujesz Codexowi zwykłym językiem, on je robi, pokazuje Ci podgląd na Twoim komputerze, a po Twoim „OK” wysyła na GitHuba. Ty klikasz jeden przycisk i po 2-3 minutach zmiana jest na stronie.

Instrukcja jest pod Windowsa 10 lub 11. Stan na grudzień 2026. Wygląd aplikacji i nazwy przycisków mogą się zmienić; liczy się cel kroku. Gdy coś wygląda inaczej, zrób zrzut ekranu i wklej go Codexowi z pytaniem „co mam teraz kliknąć?”.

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

1. Zainstaluj aplikację Codex na Windowsa ze sklepu Microsoft Store: https://get.microsoft.com/installer/download/9PLM9XGG6VKS (opis od OpenAI: https://developers.openai.com/codex/app/windows). W nowszych wersjach aplikacja nazywa się po prostu „ChatGPT”, a Codex jest w niej; to ta sama aplikacja.
2. Uruchom ją i zaloguj się kontem ChatGPT.
3. Utwórz pusty folder na stronę. Otwórz Eksplorator plików (klawisze **Windows + E**), w pasku adresu u góry wpisz `%USERPROFILE%` i naciśnij Enter. Kliknij prawym przyciskiem w puste miejsce → **Nowy → Folder**, nazwa `aurema-strona`.
   Nie zakładaj go w „Dokumentach” ani na „Pulpicie”: na wielu komputerach te foldery synchronizuje OneDrive, a on przeszkadza w pracy z tysiącami małych plików.
4. W Codexie dodaj ten folder jako projekt (przycisk „Add project” / „Dodaj projekt” albo **Ctrl+O**) i otwórz w nim nową rozmowę.
5. Pod polem do pisania wybierz tryb **Ask for approval** („pytaj o zgodę”). Wtedy Codex pracuje tylko w folderze strony i pyta, zanim zrobi coś więcej. Nie włączaj trybu pełnego dostępu (*Full access*).

### 3. Pierwsze polecenie dla Codexa

Wklej Codexowi ten tekst w całości:

````text
Przygotuj ten komputer z Windowsem do zmieniania strony firmy AUREMA. Nie jestem programistą: mów po polsku, krótko, jeden krok naraz, a gdy coś muszę zrobić sam (np. zalogować się, kliknąć „Tak” w okienku Windowsa), powiedz dokładnie co i poczekaj.

1. Sprawdź, czy są: git, Node.js w wersji 24 (albo co najmniej 22.23.4) i GitHub CLI (gh). Czego brakuje, zainstaluj przez winget: "winget install --id Git.Git -e", "winget install --id GitHub.cli -e", a dla Node.js sprawdź "winget show --id OpenJS.NodeJS.LTS --versions" i zainstaluj najnowszą wersję 24.x (z opcją --version). Po instalacji powiedz mi, że mam zamknąć i otworzyć aplikację, i poczekaj.
2. Jeśli npm zgłasza „running scripts is disabled on this system”, wyjaśnij mi, co to jest, i dopiero po mojej zgodzie uruchom "Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned".
3. Zaloguj gh do mojego konta GitHub: uruchom "gh auth login" (GitHub.com, HTTPS, logowanie przez przeglądarkę) i powiedz mi, jaki kod wpisać w przeglądarce. Potem "gh auth setup-git".
4. Ustaw w gicie, kto podpisuje zmiany: imię i nazwisko zapytaj mnie, a jako e-mail użyj adresu „noreply” mojego konta GitHub (sprawdzisz go przez "gh api user"). Polecenia "git config --global user.name" i "git config --global user.email".
5. Sklonuj repozytorium https://github.com/aurema-pl/aurema-pl.github.io do tego folderu ("git clone https://github.com/aurema-pl/aurema-pl.github.io ."), uruchom "npm ci" i "npm run sprawdz". Wynik ma kończyć się "Błędy: 0".
6. Przeczytaj AGENTS.md (zwłaszcza część „Windows”) i powiedz mi w trzech zdaniach, jak będziemy razem zmieniać stronę. Wymień skille, które znalazłeś w folderze .agents/skills.
7. Uruchom podgląd ("npm run dev") i daj mi link do strony na moim komputerze. Jeśli podgląd gaśnie, powiedz mi, jak uruchomić go w terminalu aplikacji.

Niczego nie zmieniaj w plikach strony i nie wysyłaj niczego na GitHuba.
````

Gotowe, gdy widzisz stronę AUREMY pod adresem `http://localhost:4321` i Codex wymienił dwa skille: `zmiana-strony` i `domena-aurema-pl`.

Podczas instalacji:

- Codex będzie pytał o zgodę na polecenia. Czytaj, co chce zrobić; przy instalacji narzędzi z listy wyżej (`winget install …`) zgoda jest w porządku.
- Windows może pokazać okienko „Czy chcesz zezwolić tej aplikacji na wprowadzanie zmian?”. Przy instalacji Git, Node.js i GitHub CLI kliknij **Tak**.
- Gdy po instalacji Codex pisze, że nie widzi `git` albo `npm`, zamknij aplikację całkiem i otwórz ponownie.

### Podgląd strony w terminalu (gdy Codex nie może go uruchomić)

Codex na Windowsie pracuje w zabezpieczonym trybie i czasem nie utrzyma podglądu włączonego. Wtedy w aplikacji otwórz terminal (panel terminala w projekcie), wpisz `npm run dev` i naciśnij Enter. Gdy pojawi się `http://localhost:4321`, otwórz ten adres w przeglądarce. Terminal zostaw otwarty, dopóki oglądasz stronę; zamknięcie go albo **Ctrl+C** wyłącza podgląd.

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
7. Po 2-3 minutach zmiana jest na stronie. Odśwież stronę z pominięciem pamięci przeglądarki (**Ctrl+F5**).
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

- **Formularz kontaktowy** nie wysyła jeszcze wiadomości. Jak go podłączyć: część 6.
- **Polityka prywatności nie wymienia Albacrossa**, a skrypt Albacross działa na stronie (tak było już w WordPressie). Warto dopisać go do polityki albo wyłączyć.
- **Opisy dla Google** są puste na stronach Technologia, Realizacje i Materiały do pobrania.

## Część 6. Podłączenie formularza kontaktowego (Web3Forms, raz, ok. 10 minut)

Formularz na stronie Kontakt nie ma własnego serwera. Wiadomości przekazuje dalej darmowa usługa **Web3Forms**: dostaje treść formularza i wysyła ją mailem na adres, który podasz. Do tego potrzebny jest jej klucz (ciąg liter i cyfr). Dopóki klucza nie ma, formularz pokazuje komunikat „Formularz nie jest jeszcze podłączony. Napisz do nas bezpośrednio.”

### 1. Zdecyduj, na jaki adres mają przychodzić zgłoszenia

Najlepiej wspólna skrzynka firmy, np. `kontakt@aurema.pl`, a nie prywatna. Klucz jest przypisany do jednego adresu; żeby zmienić adres, zakłada się nowy klucz.

### 2. Załóż klucz

1. Wejdź na https://web3forms.com.
2. Na stronie głównej jest pole „Create your Access Key” (utwórz klucz dostępu). Wpisz adres z punktu 1 i kliknij przycisk obok.
3. Po chwili na ten adres przyjdzie mail od Web3Forms z kluczem. Wygląda mniej więcej tak: `a1b2c3d4-e5f6-7890-abcd-ef1234567890` (36 znaków z myślnikami). Jeśli maila nie ma po 10 minutach, sprawdź spam i kwarantannę w Microsoft 365 (Outlook w przeglądarce → „Wiadomości-śmieci”).

Plan darmowy wystarcza: do 250 wiadomości miesięcznie. Klucza nie trzeba ukrywać, bo i tak widać go w kodzie każdej strony z formularzem. Gdyby kiedyś przez formularz zaczął przychodzić spam, zakładasz nowy klucz i podmieniasz go tak samo jak niżej.

### 3. Wpisz klucz na stronę

W Codexie, w nowej rozmowie:

```text
Użyj skilla zmiana-strony.
Co zmienić: podłącz formularz kontaktowy. Klucz Web3Forms: (wklej klucz z maila)
Gdzie: formularz na stronie Kontakt.
```

Dalej jak przy każdej zmianie (część 2): Codex wpisze klucz, pokaże podgląd i zapyta, czy wysłać wiadomość testową z Twojego komputera. Zgódź się. W polach formularza Codex wpisze „TEST”. Po wysłaniu na stronie pojawia się „Dziękujemy. Odezwiemy się wkrótce.”, a za chwilę mail na skrzynkę z punktu 1, z tematem „Nowy kontakt ze strony aurema.pl”. Pierwszy raz sprawdź też spam. Jeśli tam trafił, oznacz go „To nie są wiadomości-śmieci”, żeby kolejne zgłoszenia trafiały do skrzynki odbiorczej.

Potem „OK, wyślij na GitHuba” i zatwierdzenie pull requestu (*Merge*). Po publikacji wyślij jeszcze jedną wiadomość testową z prawdziwej strony (`/kontakt/`).

### 4. Polityka prywatności

Dane z formularza (firma, kontakt, treść wiadomości) przechodzą przez zewnętrzną usługę Web3Forms. Polityka prywatności mówi o odbiorcach danych ogólnie („podmiotom utrzymującym i obsługującym stronę”). Osoba, która przygotowała politykę, powinna ocenić, czy trzeba dopisać Web3Forms z nazwy.
