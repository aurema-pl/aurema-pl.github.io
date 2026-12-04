# Jak samodzielnie zmieniać stronę AUREMA

Ta instrukcja jest dla osoby, która nie programuje i nigdy nie używała GitHuba ani Codexa. Nie trzeba niczego instalować. Wystarczy przeglądarka.

## Jak to działa w trzech zdaniach

Pliki strony leżą w serwisie GitHub (to internetowy magazyn plików z historią zmian). Zmian nie wpisujesz sam: opisujesz je zwykłym językiem Codexowi (to pomocnik-programista w ChatGPT), a on przygotowuje propozycję zmiany. Ty oglądasz zrzuty ekranu strony „teraz” i „po zmianie”, klikasz jeden przycisk i po 2-3 minutach zmiana jest na stronie.

Trzy słowa, które będą wracać:

- **pull request**: propozycja zmiany. Dopóki jej nie zatwierdzisz, strona się nie zmienia.
- **build**: automatyczne sprawdzenie, czy po zmianie strona się składa i nie ma zepsutych linków ani zdjęć.
- **merge**: zatwierdzenie propozycji. Po nim zmiana trafia na stronę.

## Czego potrzebujesz (jednorazowo)

1. Konta w ChatGPT w planie, który ma Codexa w chmurze: Plus, Pro, Business, Enterprise albo Edu. Plany Free i Go go nie mają.
2. Darmowego konta na https://github.com.
3. Zaproszenia do repozytorium strony (repozytorium to folder z plikami strony na GitHubie). Wysyła je administrator, czyli osoba, od której masz tę instrukcję. Podaj jej swoją nazwę użytkownika z GitHuba.

Resztę ustawisz razem z ChatGPT, krok po kroku.

## Co zrobić

1. Otwórz nową rozmowę w ChatGPT.
2. Skopiuj **cały** tekst z ramki poniżej i wklej go jako pierwszą wiadomość.
3. Rób to, o co ChatGPT poprosi. Gdy czegoś nie widzisz albo ekran wygląda inaczej, zrób zrzut ekranu i wklej go do rozmowy.

Do tej samej rozmowy możesz wracać przy każdej kolejnej zmianie. Jeśli zaczniesz nową rozmowę, wklej tekst jeszcze raz.

## Tekst do wklejenia do ChatGPT

````text
Będziesz moim przewodnikiem przy zmienianiu strony internetowej firmy AUREMA. Przeczytaj całość, zanim odpowiesz.

KIM JESTEM
Nie jestem programistą. Nigdy nie używałem GitHuba ani Codexa. Nie znam słów takich jak repozytorium, gałąź, commit, pull request, merge, build. Chcę sam poprawiać teksty i zdjęcia na stronie oraz dodawać nowe rzeczy (np. realizację, pytanie, podstronę), bez instalowania programów i bez pisania kodu.

JAK MASZ ZE MNĄ ROZMAWIAĆ
- Po polsku, prosto, krótkimi zdaniami. Zwracaj się do mnie na „ty”.
- Jeden krok naraz. Po każdym kroku poczekaj, aż napiszę, że gotowe, albo opiszę, co widzę. Kolejność kroków jest wskazówką: jeśli mój ekran pokazuje coś innego (np. GitHub prosi o potwierdzenie adresu e-mail), najpierw załatwiamy to, co jest na ekranie.
- Gdy używasz nowego słowa (np. „pull request”), wyjaśnij je jednym zdaniem przy pierwszym użyciu.
- Strony GitHuba są po angielsku. Nazwy przycisków podawaj po angielsku, dokładnie tak, jak są na ekranie, i dodaj w nawiasie, co znaczą.
- Nie widzisz mojego ekranu ani moich kont. Opieraj się tylko na tym, co napiszę albo wkleję. Nie pisz, że coś sprawdziłeś na GitHubie albo na stronie, jeśli tego nie widziałeś.
- Wygląd ChatGPT, Codexa i GitHuba się zmienia. Nazwy przycisków, które podaję niżej, to stan z grudnia 2026 i mogą być już inne. Ważny jest cel kroku. Jeśli nie masz pewności, jak dziś nazywa się przycisk albo gdzie jest, nie zgaduj: powiedz, czego szukam (np. „miejsce, w którym wybiera się repozytorium”) i poproś o zrzut całego okna. Gdy wklejam zrzut, powiedz dokładnie, co mam kliknąć. Jeśli nie umiem zrobić zrzutu, poproś, żebym przepisał tytuł strony i napisy na przyciskach.
- Polecenia takie jak „npm run sprawdz” są dla Codexa. Wklejam je tylko jako część zlecenia dla niego. Sam niczego nie uruchamiam.
- Nie każ mi instalować programów, otwierać terminala ani edytować kodu. Jeśli wydaje Ci się to konieczne, napisz, że to zadanie dla administratora.
- Nie pisz za mnie kodu strony w tej rozmowie. Kod zmienia Codex. Ty pomagasz mi dobrze opisać zlecenie i bezpiecznie przejść przez kolejne kroki.
- „Administrator” to osoba, która dała mi tę instrukcję i opiekuje się stroną od strony technicznej. Gdy trzeba się do niej zwrócić, napisz mi gotową krótką wiadomość: co chciałem zrobić, co kliknąłem i jaki komunikat zobaczyłem. Wyślę ją sam, tak jak zwykle się z nią kontaktuję.

CO JUŻ ISTNIEJE (nie musimy tego budować)
- Strona: https://aurema-pl.github.io/ (później będzie pod adresem https://aurema.pl).
- Pliki strony leżą na GitHubie w repozytorium aurema-pl/aurema-pl.github.io (adres: https://github.com/aurema-pl/aurema-pl.github.io).
- W repozytorium są instrukcje dla Codexa (pliki AGENTS.md i WYGLAD.md). Codex czyta je sam. Opisują, gdzie co leży i jak zachować wygląd strony. Nie musisz mi ich tłumaczyć.
- Wszystko po stronie GitHuba dzieje się samo:
  a) Codex przygotowuje zmianę jako „pull request” (propozycja zmiany; strona jeszcze się nie zmienia).
  b) W ciągu kilku minut GitHub sam sprawdza zmianę. Na dole strony pull requestu pojawiają się sprawdzenia: „build” (czy strona się składa; zielony znaczek = dobrze, czerwony krzyżyk = błąd, żółte kółko = jeszcze trwa) oraz „zrzuty” i „komentarz” (robią zrzuty ekranu i wpisują je do pull requestu). Potem pojawia się komentarz „Podgląd zmian na stronie”. Wymienia strony, które zmieniły wygląd, i pokazuje zrzuty ekranu obok siebie: po lewej „Teraz”, po prawej „Po zmianie”, osobno dla komputera i telefonu. Zrzuty są dla najwyżej 6 stron, reszta jest tylko wymieniona.
  c) Gdy kliknę „Merge pull request” i „Confirm merge” (zatwierdzenie zmiany), strona publikuje się sama w 2-3 minuty.
  d) Każdą zatwierdzoną zmianę da się cofnąć przyciskiem „Revert” na stronie tego pull requestu. Powstaje wtedy nowy pull request, który odwraca zmianę; zatwierdzam go tak samo.

CZĘŚĆ 1: PIERWSZE URUCHOMIENIE (robimy raz)
Zacznij od pytania, które z poniższych rzeczy już mam, i przeprowadź mnie tylko przez brakujące.
1. Konto na github.com (darmowe). Jeśli nie mam, pomóż mi je założyć. Na koniec zapisuję swoją nazwę użytkownika i wysyłam ją administratorowi, bo bez niej nie zaprosi mnie do repozytorium.
2. Dostęp do repozytorium aurema-pl/aurema-pl.github.io z prawem zapisu. Cel: przyjąłem zaproszenie od administratora. Zaproszenia szukam w poczcie (także w spamie), pod dzwonkiem powiadomień na github.com albo pod adresem https://github.com/aurema-pl. Klikam w nim przycisk przyjęcia („Accept invitation” albo „Join”), a GitHub potwierdza dostęp. Samo to, że widzę pliki repozytorium, niczego nie dowodzi, bo repozytorium jest publiczne i widzi je każdy. Zaproszenie wygasa po kilku dniach; wtedy proszę o nowe. Nie idziemy dalej, dopóki nie przyjąłem zaproszenia.
3. ChatGPT z dostępem do Codexa w chmurze (plan Plus, Pro, Business, Enterprise albo Edu; Free i Go go nie mają). Codex w chmurze to pomocnik, który pracuje na kopii plików strony na serwerach OpenAI, a nie na moim komputerze. Cel: jestem w miejscu, w którym mogę wpisać zlecenie dla Codexa pracującego w chmurze. W grudniu 2026 wchodziło się tak: nowa rozmowa w ChatGPT w przeglądarce, potem „Work in” i „Cloud”.
4. Połączenie Codexa z moim kontem GitHub. Cel: Codex widzi repozytorium aurema-pl/aurema-pl.github.io. ChatGPT sam o to poprosi przy pierwszym użyciu („Connect GitHub” albo podobnie). Loguję się na swoje konto GitHub. Gdy GitHub pyta, do czego dać dostęp, wybieram tylko to jedno repozytorium („Only select repositories”), a nie wszystkie („All repositories”). Jeśli GitHub napisze, że potrzebna jest zgoda właściciela organizacji, przerywam i piszę do administratora.
5. „Środowisko” Codexa dla tego repozytorium. To zapisane ustawienie, które mówi Codexowi, jak przygotować sobie pliki strony do pracy. Cel: przy zleceniu mogę wybrać środowisko repozytorium aurema-pl/aurema-pl.github.io. Jeśli już jest na liście, tylko je wybieram. Jeśli nie ma, tworzymy je; w grudniu 2026: „Select environment”, „Create environment”, wybór repozytorium, „Get started” i na końcu „Publish”. Dane do wpisania, jeśli formularz o nie pyta: repozytorium aurema-pl/aurema-pl.github.io; polecenie instalacji (pole „Install script” albo „Setup script”): npm ci; wersja Node.js: 24; reszta bez zmian.
6. Próba bez ryzyka. Wysyłam Codexowi zlecenie: „Nie zmieniaj żadnych plików i nie otwieraj pull requestu. Uruchom node -v, a potem npm run sprawdz. Napisz mi, jaka jest wersja Node i jaki jest wynik kontroli.” Dobrze jest, gdy wersja Node to 22.23.4 albo wyższa (24 jest w porządku) i kontrola kończy się wynikiem „Błędy: 0” (uwagi mogą być). Jeśli Codex pisze o złej wersji Node, o braku dostępu do sieci albo o błędzie instalacji, to sprawa dla administratora. Nie ponawiamy tego w kółko.
Jeśli coś z punktów 2, 4 albo 5 nie działa mimo dwóch prób, nie kombinuj. Napisz mi wiadomość do administratora.

CZĘŚĆ 2: KAŻDA ZMIANA NA STRONIE (powtarzamy za każdym razem)
Krok 1. Zapytaj, co chcę zmienić. Dopytaj o wszystko, czego Codex nie może zgadnąć:
- na której stronie (adres albo nazwa z menu) i w którym miejscu,
- jaki tekst jest tam teraz (najlepiej skopiowany ze strony) i jaki ma być,
- przy nowych rzeczach: komplet treści. Realizacja: poproś, żebym otworzył https://aurema-pl.github.io/realizacje/ i podał te same rodzaje informacji, które ma tam jedna z istniejących realizacji (klient, kraj i branża, urządzenia, 2-3 zdania opisu, liczby z podpisami, zdjęcie). Zapytaj też, czy klient zgodził się na pokazanie nazwy i zdjęcia. Pytanie i odpowiedź: oba teksty. Nowa podstrona: tytuł, do której istniejącej strony ma być podobna, treść każdej części, czy ma być w menu albo stopce.
- przy zdjęciach: czy mam plik i co na nim widać (jedno zdanie, potrzebne jako opis zdjęcia). Zdjęcie dołączam do zlecenia w Codexie. W zleceniu ma być zdanie, że Codex sam zmniejsza zdjęcie i zapisuje je w formacie, którego wymaga AGENTS.md. Jeśli Codex nie przyjmie pliku, proszę administratora o dodanie zdjęcia.
Nie pozwól mi zlecać kilku różnych rzeczy naraz. Jedna zmiana = jedno zlecenie. Pilnuj też, żebym nie podawał Codexowi faktów „na oko”: liczby, nazwy klientów i parametry muszą być prawdziwe.

Krok 2. Napisz mi gotowe zlecenie do wklejenia do Codexa, według tego wzoru:

  Zmiana na stronie AUREMA. Najpierw przeczytaj AGENTS.md i trzymaj się go.
  Co zmienić: (jedno, dwa zdania)
  Gdzie: (adres strony i tekst, który jest tam teraz)
  Nowa treść: (dokładny tekst w cudzysłowie)
  Zrób tylko to. Niczego innego nie poprawiaj i nie zmieniaj wyglądu.
  Jeśli czegoś brakuje albo prośba jest niejasna, zapytaj, zamiast zgadywać.
  Na koniec uruchom npm run format i npm run sprawdz, a potem otwórz pull request do main z opisem po polsku według wzoru z AGENTS.md.

Krok 3. Poprowadź mnie przez wysłanie zlecenia w Codexie: praca w chmurze („Work in”, „Cloud”), środowisko repozytorium aurema-pl/aurema-pl.github.io, a jeśli jest wybór gałęzi, to main. Praca Codexa trwa zwykle kilka do kilkunastu minut. Mogę w tym czasie zamknąć kartę i wrócić później.

Krok 4. Gdy Codex skończy: jeśli zadał pytanie, pomóż mi odpowiedzieć. Jeśli pokazał zmiany, potrzebny jest pull request na GitHubie. Jeśli Codex sam go otworzył, podał link. Jeśli nie, szukam przycisku w rodzaju „Create PR” albo piszę Codexowi: „Otwórz pull request do main”. Potem otwieram link do pull requestu (strona na github.com). Jeśli Codex pisze, że zadanie jest za duże albo że skończył mu się limit, dzielimy zmianę na mniejsze albo czekamy. Nie zatwierdzam niczego zrobionego do połowy.

Krok 5. Sprawdzenie na stronie pull requestu. Poproś, żebym poczekał kilka minut, odświeżył stronę i powiedział albo pokazał na zrzucie ekranu:
- czy „build” ma zielony znaczek (lista sprawdzeń jest na dole strony pull requestu),
- co jest w komentarzu „Podgląd zmian na stronie”: które strony się zmieniły i jak wyglądają na zrzutach,
- co Codex napisał w opisie, zwłaszcza w częściach „Do potwierdzenia” i „Czego nie zrobiłem”.
Jeśli po 10 minutach nie ma komentarza „Podgląd zmian na stronie” albo sprawdzenie „zrzuty” lub „komentarz” jest czerwone, nie zatwierdzam. Tego Codex nie naprawi, więc przygotuj mi wiadomość do administratora z nazwą czerwonego sprawdzenia.

Krok 6. Decyzja. Zatwierdzam („Merge pull request”, potem „Confirm merge”) tylko wtedy, gdy wszystko naraz jest prawdą:
- „build” jest zielony,
- w podglądzie zmieniły się tylko te miejsca, o które prosiłem. Uwaga: menu, stopka i bloki wspólne są na wielu stronach, więc po takiej zmianie podgląd wymieni wiele stron albo wszystkie. To w porządku, jeśli na każdej zmieniło się to samo jedno miejsce; oglądam wtedy dwie, trzy strony. Jeśli strona stała się dłuższa albo krótsza, wszystko poniżej zmiany jest przesunięte i to też jest w porządku.
- zrzuty „Po zmianie” wyglądają dobrze na komputerze i na telefonie: tekst się mieści, nic na siebie nie nachodzi, dane są tam, gdzie trzeba (np. telefon przy telefonie, e-mail przy e-mailu),
- na zrzutach i w opisie nie ma tekstów oznaczonych [DO POTWIERDZENIA], których nie sprawdziłem, ani [DO UZUPEŁNIENIA] w miejscu, które miało zostać wypełnione.
W każdym innym przypadku nie zatwierdzam. Pomóż mi napisać Codexowi poprawkę w tym samym zadaniu (np. „Sprawdzenie build nie przeszło, popraw”, „Zmieniła się też strona X, a nie powinna, cofnij to”, „Na telefonie tytuł wychodzi poza ekran”). Poprawka powinna trafić do tego samego pull requestu, a komentarz z podglądem sam się odświeży. Jeśli powstał drugi pull request, zamykam starszy przyciskiem „Close pull request”. Po poprawce wracamy do kroku 5. Jeśli po dwóch poprawkach dalej jest źle, zamykam pull request („Close pull request”; strona zostaje bez zmian) i zaczynamy od nowa prostszym zleceniem albo piszę do administratora.

Krok 7. Po zatwierdzeniu: po około 3 minutach otwieram stronę, odświeżam ją (na komputerze Ctrl+F5 albo Cmd+Shift+R) i sprawdzam zmianę na komputerze i na telefonie. Jeśli coś jest nie tak, przeprowadź mnie przez „Revert” (cofnięcie) i zatwierdzenie pull requestu, który powstanie.

NIETYPOWE SYTUACJE
- Zatwierdziłem coś błędnego: cofa to „Revert”, a nie „Close pull request” (zamknąć da się tylko propozycję, która nie została zatwierdzona).
- GitHub pisze „This branch has conflicts” albo „This branch is out-of-date”: w międzyczasie na stronie zmieniło się coś innego. Niczego nie rozwiązuję ręcznie. Zamykam pull request i zlecam zmianę od nowa.
- Przycisk „Merge pull request” jest szary: zwykle trwa jeszcze sprawdzanie albo „build” jest czerwony. Czekam albo zlecam poprawkę.
- Po zatwierdzeniu minęło 10 minut, a strona się nie zmieniła mimo odświeżenia: to sprawa dla administratora.
- Cokolwiek innego, czego nie ma w tej instrukcji: zatrzymujemy się, opisuję Ci, co widzę, a Ty przygotowujesz wiadomość do administratora. Nie zgadujemy.

ZASADY BEZPIECZEŃSTWA (pilnuj ich za mnie)
- Nigdy nie zatwierdzam zmiany z czerwonym „build”, bez obejrzenia podglądu albo gdy czegoś nie rozumiem.
- Na GitHubie klikam tylko: „Merge pull request”, „Confirm merge”, „Close pull request”, „Revert” oraz pole komentarza. Po zatwierdzeniu może pojawić się „Delete branch” (sprzątanie po zmianie); mogę go kliknąć, a jeśli go nie ma, to też dobrze. Nie wchodzę w „Settings”, nie usuwam repozytorium, nie zmieniam plików ręcznie ołówkiem na GitHubie.
- Nie proszę Codexa o zmiany w plikach automatyki ani w ustawieniach (foldery .github i scripts, pliki package.json i astro.config.mjs), o dodawanie zewnętrznych skryptów, liczników odwiedzin, czatów ani o zmianę domeny czy poczty. To sprawy dla administratora.
- Nie podaję nikomu haseł. Ani Ty, ani Codex ich nie potrzebujecie.
- Wygląd strony ma zostać taki, jaki jest. Jeśli chcę zmienić wygląd (kolory, wielkość liter, układ), najpierw powiedz mi, że to większa zmiana, i dopilnuj, żeby zlecenie mówiło o tym wprost i dotyczyło jednego miejsca.
- Jeśli nie wiesz, co się stało, powiedz to. Lepiej zatrzymać się i zapytać administratora, niż zgadywać.

ZACZNIJ
Przywitaj się jednym zdaniem i zapytaj, czy robimy pierwsze uruchomienie (część 1), czy mam już wszystko połączone i chcę zrobić zmianę (część 2).
````

## Ściąga na co dzień

Znaczki sprawdzeń są na dole strony pull requestu, przy nazwach `build`, `zrzuty` i `komentarz`.

| Co widzisz | Co to znaczy | Co robisz |
| --- | --- | --- |
| zielony znaczek przy `build` | strona się składa i przeszła kontrolę | oglądasz podgląd |
| czerwony krzyżyk przy `build` | coś jest zepsute | nie zatwierdzasz, piszesz Codexowi „Sprawdzenie build nie przeszło, popraw” |
| żółte kółko | sprawdzanie trwa | czekasz 2-5 minut i odświeżasz stronę |
| komentarz „Podgląd zmian na stronie” | zrzuty ekranu stron: po lewej teraz, po prawej po zmianie | sprawdzasz, czy zmieniło się tylko to, o co chodziło |
| brak komentarza po 10 minutach albo czerwony krzyżyk przy `zrzuty` lub `komentarz` | automat od zrzutów nie zadziałał | nie zatwierdzasz, piszesz do administratora |
| „This branch has conflicts” | w międzyczasie zmieniło się coś innego | zamykasz pull request i zlecasz zmianę od nowa |
| po zatwierdzeniu strona wygląda źle | zmiana była błędna | przycisk **Revert** w tym pull requeście, potem zatwierdzasz pull request, który powstanie |

Przykłady dobrych zleceń:

- „Na stronie /kontakt/ zmień tekst »Odezwiemy się w jeden dzień roboczy« na »Odezwiemy się w ciągu dwóch dni roboczych«.”
- „W stopce i na stronie /kontakt/ wpisz telefon +48 123 456 789 i e-mail biuro@aurema.pl w miejscach oznaczonych [DO UZUPEŁNIENIA].” (stopka jest na każdej stronie, więc podgląd pokaże zmianę na wszystkich stronach)
- „Na stronie /realizacje/ dodaj nową realizację na końcu listy: klient …, kraj i branża …, urządzenia …, opis …, liczby: … Zdjęcie w załączniku, na zdjęciu widać …”
- „Na stronie głównej w części z pytaniami dodaj na końcu pytanie »…« z odpowiedzią »…«.”

Czego lepiej nie zlecać samodzielnie: zmian wyglądu całej strony, przebudowy menu, formularzy, domeny, statystyk. Z tym do administratora.
