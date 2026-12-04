# Wygląd strony AUREMA

Zasady dla każdego, kto dobudowuje albo zmienia stronę (także dla Codexa). Wygląd jest ustalony i ma zostać taki, jaki jest. Nie poprawiamy go „przy okazji”. Zmieniamy go tylko wtedy, gdy prośba wprost dotyczy wyglądu.

**Kopia ma pierwszeństwo przed zasadami.** Zasady z części 1 i 5 (tylko zmienne, bez pikseli, tylko grubości 400 i 600, bez kursywy, bez `style="..."`) dotyczą nowych reguł i nowego HTML, które piszesz sam. Reguły CSS i HTML przenoszone z istniejących stron kopiuj znak w znak, także gdy mają kod koloru (np. `#fff`, `#fbfbfb`), piksele albo `rem`, grubość 300, kursywę albo `style="--zmienna: ..."`. Nie „poprawiaj” ich, bo zmienisz wygląd.

Podgląd wszystkich bloków, kolorów, tekstów i przycisków: strona **/wzornik/** (lokalnie `npm run dev`, potem http://localhost:4321/wzornik/). Nie ma jej w menu, w stopce ani w Google. Listy „występuje na” i tabela bloków jednej strony liczą się tam same przy każdym buildzie.

## 1. Zasady wyglądu

### Kolory

W CSS pisz zawsze nazwę zmiennej, np. `color: var(--base)`, nigdy kodu koloru (`#1f2937`, `rgb(...)`, `oklch(...)`). Zmienne pochodzą z `public/css/11-automatic.css` (tego pliku nie zmieniamy).

| Zmienna | Do czego |
| --- | --- |
| `--base` | tekst i nagłówki, ciemny przycisk, grube linie |
| `--base-semi-light` | tekst pomocniczy: opisy, podpisy, wstęp sekcji |
| `--base-light` | cienkie linie podziału, tekst na ciemnym tle |
| `--base-ultra-light` | tło sekcji na zmianę (np. lista rozwiązań) |
| `--base-ultra-dark` | tło ciemnych sekcji |
| `--primary` | kolor marki: tło pomarańczowego przycisku, kropki, słońca, uchwyty, cienkie akcenty |
| `--primary-semi-dark` | wstęp pod dużym tytułem, nadtytuł, linki w jasnych sekcjach, wyróżnione słowa |
| `--primary-light` | tło wezwania końcowego; akcenty i linki na ciemnym tle |
| `--primary-dark` | tekst i linie na tle wezwania końcowego, linki w polityce prywatności |
| `--neutral-ultra-light` | tło większości jasnych sekcji i nagłówków stron, tekst na ciemnym tle |
| `--white` | tło strony, kart i części sekcji |

Pozostałe odcienie (np. `--secondary`, `--neutral`, `--danger`) są w palecie, ale strona ich prawie nie używa. Nie wprowadzaj ich w nowych miejscach bez wyraźnej prośby.

Tła sekcji: białe (domyślne), `--neutral-ultra-light`, `--base-ultra-light` albo `--base-ultra-dark`. Jeśli w sekcji jest zdjęcie w ramce `stripes`, ustaw w sekcji `--stripes` na ten sam kolor co tło (tak robią istniejące sekcje).

### Typografia

- Jeden krój: DM Sans. Nowe teksty: grubości 400 (zwykły) i 600 (pogrubiony), bez kursywy i bez innych fontów. Istniejące wyjątki zostają, gdy je kopiujesz: tytuł `.hero__title` na stronie głównej ma grubość 300, a `.area__question` (`technologia/index.css`) i `.stages__note` (`w-czym-mozemy-pomoc.css`) są kursywą.
- Rozmiary tylko ze zmiennych, rosną płynnie z szerokością ekranu: nagłówki `--h1` … `--h6`, tekst `--text-xs`, `--text-s`, `--text-m` (zwykły akapit), `--text-l`, `--text-xl`, `--text-xxl`.
- Tytuł sekcji: klasa `section-title`, wstęp sekcji: `section-lead`, nadtytuł z kropką: `eyebrow`, wyróżnione słowa w tytule: `<span class="accent">`. Cztery układy, w których stoją dziś na stronie, pokazuje `/wzornik/#typografia`.

### Odstępy

- Między elementami: `--space-xs`, `--space-s`, `--space-m`, `--space-l`, `--space-xl`, `--space-xxl`.
- Góra i dół sekcji: `--section-space-s`, `--section-space-m`, `--section-space-l`. W regule sekcji ustawia się je przez `--section-padding-block: <góra> <dół>`, np. `--section-padding-block: var(--section-space-m) var(--section-space-m);`.
- Boki strony: `--gutter` (ustawia się samo).
- Nie wpisuj odstępów ani rozmiarów tekstu w pikselach.

### Budowa sekcji

Każda sekcja ma ten sam szkielet i nazwy klas w stylu `blok__element--wariant`:

```html
<section data-etch-element="section" class="nazwa-sekcji">
  <div data-etch-element="container" class="nazwa-sekcji__inner">
    ...
  </div>
</section>
```

Atrybuty `data-etch-element` dają szerokość treści i marginesy. Nie usuwaj ich.

Nowa sekcja złożona z elementów wspólnych (np. `features`, `vsteps`) dostaje własną klasę w tym stylu: nazwa strony i treści, np. `uslugi-zalety` z elementami `uslugi-zalety__inner`. Jej reguły (tło, odstępy, układ) idą do pliku CSS tej strony, a elementy wspólne zachowują swoje klasy.

### Która reguła wygrywa

Styl strony z `public/css/strony/` ładuje się po `04-bloki.css`, więc przy tej samej specyficzności selektora wygrywa reguła strony. Nie dopisuj klasy bloku wspólnego (np. `text-link`, `btn--primary`, `eyebrow`, `accent`, `section-title`) do elementu, który ma już klasę z regułą strony ustawiającą te same własności, bez sprawdzenia w przeglądarce, że wygląda tak, jak trzeba.

## 2. Katalog bloków

Komponenty są w `src/components/bloki/`. Na górze każdego pliku jest opis wszystkich propsów. Style bloków są w `public/css/04-bloki.css`.

| Komponent | Kiedy użyć | Propsy |
| --- | --- | --- |
| `NaglowekPodstrony` | nagłówek zwykłej podstrony: duży tytuł, słońce nad liniami, wstęp | wymagane: `tytul`, `scena`; opcjonalne: `opis`, `wariant`, `opisPrzyTytule`, treść w środku |
| `NaglowekTechnologii` | nagłówek podstrony jednej technologii: okruszek, tytuł, wstęp, zdjęcie | wymagane: `nazwa`, `tytul`, `opis`, `zdjecie` |
| `Rozwiazania` + `Rozwiazanie` | lista rozwiązań na podstronie technologii | `Rozwiazania` wymagane: `tytul`; `Rozwiazanie` wymagane: `nazwa`, `opis`, `kiedy`, `uwaga` oraz `zdjecie` albo `film`; opcjonalne: `link` |
| `Realizacja` | jedna realizacja na liście `/realizacje/` | wymagane: `id`, `zdjecie`, `meta`, `nazwa`, `zestaw`, `tekst`, `liczby`; opcjonalne: `film` |
| `WezwanieKoncowe` | ostatnia sekcja strony, przed stopką: wezwanie do kontaktu na jasnym pomarańczowym tle. Na stronie stoi tylko raz | wymagane: `tytul`; opcjonalne: `opis`, `przycisk`, `adres`, `id`, `glowna` (tylko strona główna) |

**Zaproszenie do rozmowy w środku strony** to nie `WezwanieKoncowe`, tylko kopia paska `.cta-band` ze strony głównej: HTML z `src/pages/index.astro` (sekcja `class="cta-band"`), reguły `.cta-band` i `.cta-panel*` z `public/css/strony/index.css` (dokładne linie podaje tabela na `/wzornik/`). Nie potrzebuje skryptu. Jeśli strona ma już `WezwanieKoncowe`, a prośba brzmi ogólnie „dodaj zaproszenie do rozmowy”, zapytaj, czy chodzi o pasek w środku strony, czy o zmianę tekstu istniejącego wezwania na końcu. Drugiego `WezwanieKoncowe` nie dodawaj.

`Horyzont` rysuje scenę wewnątrz `NaglowekPodstrony`. Nie używaj go osobno.

Przykłady. Każdy komponent użyty na stronie musi mieć swój `import` na górze pliku, inaczej build się nie uda. Pierwszy przykład to strona w `src/pages/` (ścieżka od `../`), drugi to strona w `src/pages/technologia/` (ścieżka od `../../`):

```astro
---
import NaglowekPodstrony from "../components/bloki/NaglowekPodstrony.astro";
import WezwanieKoncowe from "../components/bloki/WezwanieKoncowe.astro";
---
<NaglowekPodstrony
  tytul={["Pierwsza linia tytułu", "druga linia"]}
  opis="Jedno, dwa zdania wstępu."
  scena={{
    widok: "0 -230 1440 350",
    slonce: { cx: "1080", cy: "-34", r: "180" },
    pokrywa: "-3000 10 1000 10 1080 2 1160 10 4440 10 4440 122 -3000 122",
    linie: [
      "-3000 10 1000 10 1080 2 1160 10 4440 10",
      "-3000 34 950 34 1080 21 1210 34 4440 34",
      "-3000 58 900 58 1080 40 1260 58 4440 58",
      "-3000 82 850 82 1080 59 1310 82 4440 82",
      "-3000 106 800 106 1080 78 1360 106 4440 106",
    ],
  }}
/>

<WezwanieKoncowe tytul="Sprawdźmy, czy to dobry ruch" opis="Opcjonalne zdanie pod tytułem." przycisk="Porozmawiajmy" />
```

```astro
---
import NaglowekTechnologii from "../../components/bloki/NaglowekTechnologii.astro";
import Rozwiazania from "../../components/bloki/Rozwiazania.astro";
import Rozwiazanie from "../../components/bloki/Rozwiazanie.astro";
---
<NaglowekTechnologii
  nazwa="Transport"
  tytul={["Tytuł podstrony", "w dwóch liniach"]}
  opis="Jedno zdanie wstępu."
  zdjecie={{ src: "/media/2026/11/plik.webp", alt: "Opis zdjęcia po polsku", width: "1200", height: "896" }}
/>

<Rozwiazania tytul="Elementy, które dobieramy do Twojego przepływu">
  <Rozwiazanie
    zdjecie={{ src: "/media/2026/11/plik.webp", alt: "Opis zdjęcia", width: "1200", height: "896" }}
    nazwa="Nazwa rozwiązania"
    opis="Czym jest i jak działa."
    kiedy="Kiedy ma sens."
    uwaga="O czym pamiętać."
    link={{ tekst: "Zobacz składowanie", adres: "/technologia/skladowanie/" }}
  />
</Rozwiazania>
```

Nową realizację dodaj, kopiując sąsiedni `<Realizacja ... />` w `src/pages/realizacje.astro` i podmieniając treść. **Pierwsza realizacja na liście jest zawsze duża**, kolejne mniejsze (tak działają reguły `.story:first-child`). Nową wstaw więc za pierwszą, zwykle na końcu pierwszej listy `<ul class="stories">`, przed sekcją `cases cases--dark`. Na samą górę albo do sekcji wyróżnionej (`cases--dark`) trafia tylko wtedy, gdy prośba mówi to wprost. Dopisz też link do jej kotwicy (`#` + `id`) na liście `<ul class="case-links">` w nagłówku tej strony, kopiując sąsiedni `<li>`, w tej samej kolejności co realizacje.

Ważne przy komponentach:

- **Teksty w propsach piszesz zwykłym tekstem.** Znaczniki (`<strong>`, `<br>`) i encje (`&amp;`, `&nbsp;`, `&#123;`) wyjdą na stronie dosłownie, jako znaki. Sam znak `&` i nawiasy klamrowe w propsie w cudzysłowie (`tytul="..."`) działają bez zamiany, więc zasady 4 z `AGENTS.md` (`&#123;`) w propsach nie stosuj. Jeśli tekst potrzebuje znaczników, zapytaj, zanim zmienisz komponent.
- **`NaglowekPodstrony`** potrzebuje w pliku CSS strony reguły `.sub-hero__stage`. Bez niej tytuł i scena ze słońcem ułożą się jeden pod drugim zamiast na sobie. Skopiuj ją w całości (jest taka sama na każdej stronie, np. w `public/css/strony/wzornik.css`):

  ```css
  .sub-hero__stage { display: grid; & > * { grid-area: 1 / 1; } @media (width < 768px) { & > :last-child { grid-area: 2 / 1; margin-block-start: var(--space-m); } } }
  ```

- **`scena`** jest inna na każdej stronie (inny `widok` i położenie słońca) i idzie w parze z `wariant`. Skopiuj scenę i wariant z tej samej strony, razem z jej regułami (tabela „Reguły nagłówka podstrony” na `/wzornik/#bloki-jednej-strony`). Scena z przykładu wyżej pochodzi z `/technologia/`, jedynej strony bez wariantu. Liczb w scenie nie zmieniaj, chyba że prośba dotyczy wyglądu słońca.
- **`wariant`** dopisuje klasę `sub-hero--<wariant>` (np. `wariant="industries"` na `/branze/`), która zmienia odstępy i szerokość tytułu. Jej reguła jest tylko w pliku CSS tamtej strony. Jeśli kopiujesz stronę z `wariant=...`, wybierz jedno: skopiuj regułę `.sub-hero--<wariant>` z jej pliku CSS (nagłówek będzie jak na tamtej stronie) albo usuń `wariant` (nagłówek będzie jak na `/technologia/` i `/wzornik/`). **Reguła `.sub-hero--<wariant>` musi stać w pliku nad `.sub-hero__stage`**, tak jak w `branze.css` (linia 1 wariant, linia 2 stage). Odwrotna kolejność zmienia odstęp sceny na telefonie. Tak samo `opisPrzyTytule` działa tylko z regułą `.sub-hero__copy` (z `materialy-do-pobrania.css`), a treść w środku nagłówka (np. lista `case-links` na `/realizacje/`, `area-links` na `/technologia/`) tylko z regułami jej klas z pliku CSS tamtej strony.
- **`Realizacja`** ma style tylko w `public/css/strony/realizacje.css`, więc działa na `/realizacje/`.
- **Animacje i filmy** robi skrypt strony. Liczniki (np. liczby w `Realizacja`) i wejścia sekcji działają z każdym skryptem podstron. Film w pętli w `Rozwiazanie` (`data-inview-play`) i przycisk filmu (`data-film`, np. w `Realizacja`) działają na podstronach tylko ze skryptem `/js/podstrony-wariant-b.js` albo `/js/podstrony-o-nas.js` (na stronie głównej oba obsługuje `/js/strona-glowna.js`).

### Elementy wspólne bez komponentu

Mają style w `04-bloki.css`, więc ich kształt, rozmiar i układ są takie same na każdej stronie. Dwie rzeczy zależą od sekcji, w której stoją: kolor linku `text-link` (patrz niżej) i wygląd na ciemnym tle, gdzie sekcja nadpisuje kolory tekstu w swoim pliku CSS (np. `.tech-dark` w `technologia/skladowanie.css`). Dlatego do ciemnej sekcji kopiuj istniejącą ciemną sekcję razem z jej regułami, zamiast składać ją z elementów. Kopiuj HTML elementów z `/wzornik/` albo z istniejącej strony (ta sama lista jest na `/wzornik/#elementy`):

- `section-head`, `section-title`, `section-lead` (nagłówek sekcji), `eyebrow` (nadtytuł z kropką), `accent` (wyróżnione słowa);
- `features` (trzy cechy z kropką, obok siebie): do rzeczy równoległych, np. zalet. Wersja z liniami `features--ruled` ma regułę tylko w `technologia/index.css`;
- `vsteps` (kroki w pionie): do kolejności, np. etapów pracy. Poziome kroki `.flow` są tylko na `/technologia/transport/` i mają style w jej pliku;
- `stripes` (ramka zdjęcia). **Ramka nie ma własnej wysokości.** Daj elementowi drugą klasę sekcji i w pliku CSS strony nadaj jej proporcje, np. `<figure class="stripes moja-sekcja__media">` i `.moja-sekcja__media { aspect-ratio: 4 / 3; }`, bo inaczej zdjęcie się nie pokaże. Proporcje wpisz takie jak proporcje zdjęcia (z jego `width` i `height`, np. 1200 × 896 to `aspect-ratio: 1200 / 896`), wtedy zdjęcie nie zostanie przycięte. W sekcji ustaw też `--stripes` na kolor tła (patrz „Kolory”);
- `film-btn` (przycisk „Obejrzyj film”), `placeholder` (miejsce na zdjęcie, którego jeszcze nie ma), `sun-lines` (scena ze słońcem i liniami w sekcji);
- `text-link` (link ze strzałką). **Nie ma własnego koloru**: na każdej stronie nadaje mu go reguła sekcji. W nowej sekcji dopisz w jej regule `& .text-link { color: var(--primary-semi-dark); }` (jasne tło) albo `& .text-link { color: var(--primary-light); }` (ciemne tło), np. `.moja-sekcja { background: var(--white); & .text-link { color: var(--primary-semi-dark); } }`;
- `btn--primary` i `btn--primary btn--dark` (przyciski). Nie łącz `btn--dark` z `btn--ghost` (obrysowany przycisk ze strony głównej);
- `cases` (tylko tło i odstępy sekcji z realizacjami; reszta jej reguł jest w pliku CSS strony, patrz tabela na `/wzornik/`);
- `carousel` (karuzela): potrzebuje skryptu `/js/technologie.js` albo `/js/podstrony-o-nas.js`, a karty i podpisy mają dodatkowe reguły w pliku CSS strony (`o-nas.css`, `technologia/index.css`);
- `before-after` (porównanie przed i po): elementy `before-after__*` mają style w `04-bloki.css`, ale sekcja `.before-after` ze strony głównej ma regułę w `index.css` i działa ze skryptem `/js/strona-glowna.js`, a suwak ręczny `.before-after__figure--manual` potrzebuje reguły z `technologia/skladowanie.css` i skryptu podstron (np. `/js/podstrony.js`).

### Bloki jednej strony

Pozostałe sekcje (około 60) są wpisane wprost w pliki stron, a ich style są w pliku CSS tej strony. **Zanim napiszesz nową sekcję z własnym układem, poszukaj tu podobnej i ją skopiuj.** Najczęstsze potrzeby:

| Potrzeba | Skopiuj sekcję |
| --- | --- |
| zdjęcie obok tekstu z linkiem | `.tech-band` z `/technologia/skladowanie/` |
| tytuł, zdjęcie i trzy kroki w poziomie | `.tech-flow` z `/technologia/transport/` |
| lista wierszy „sytuacja → odpowiedź” | `.help-come` z `/w-czym-mozemy-pomoc/` |
| ciemny panel z przyciskiem w środku strony | `.cta-band` ze strony głównej |
| pytania i odpowiedzi | `.faq` ze strony głównej |
| pliki do pobrania | `.tech-files` z `/materialy-do-pobrania/` |
| „dla kogo tak, dla kogo nie” | `.fit` ze strony głównej |
 Tabela na `/wzornik/#bloki-jednej-strony` podaje dla każdej: stronę, plik i linię HTML, linie w pliku CSS strony z regułami do przeniesienia i skrypt strony. Te linie obejmują reguły wszystkich klas z HTML sekcji, także elementów o innej nazwie niż sekcja (np. `.industry*` w `.industries`, `.cta-panel*` w `.cta-band`).

## 3. Nowa podstrona krok po kroku

1. **Skopiuj najbliższą stronę.** Np. `src/pages/branze.astro` → `src/pages/nowa-strona.astro`. Adres strony to ścieżka pliku (`/nowa-strona/`). Podstrona technologii idzie do `src/pages/technologia/`. Plik w podfolderze jest o poziom głębiej, więc jeśli kopiujesz stronę między `src/pages/` a `src/pages/technologia/`, popraw ścieżki wszystkich importów na górze pliku (`../` ↔ `../../`), inaczej strona się nie zbuduje.
2. **Popraw obiekt `strona` na górze pliku:** `tytul` („Nazwa - AUREMA”), `opis` (jedno zdanie dla Google), `adres` (`"/nowa-strona/"`), `css` (`"/css/strony/nowa-strona.css"`; dla podstrony technologii `"/css/strony/technologia/nowa-strona.css"` i adres `"/technologia/nowa-strona/"`), `skrypty` i `klasaBody` (skopiuj z tej samej strony). `css` zostaw tylko wtedy, gdy strona będzie miała własne reguły (krok 4): strona złożona z samych komponentów `NaglowekTechnologii`, `Rozwiazania` i `WezwanieKoncowe` nie potrzebuje pliku CSS, więc usuń wtedy `css` z obiektu. Z `klasaBody` usuń fragment `page-id-…` albo `postid-…` (numer strony z WordPressa, żaden styl ani skrypt go nie używa), resztę zostaw.
3. **Złóż treść z bloków:** na górze `NaglowekPodstrony` albo `NaglowekTechnologii`, w środku sekcje skopiowane z istniejących stron i elementy wspólne, na końcu `WezwanieKoncowe`. Usuń sekcje, których nowa strona nie potrzebuje. Jeśli skopiowany `NaglowekPodstrony` ma `wariant=...`, zdecyduj, czy go zostawić (wtedy w kroku 4 skopiuj też jego regułę), czy usunąć (patrz „Ważne przy komponentach”).
4. **Plik CSS strony:** utwórz `public/css/strony/nowa-strona.css` (podstrona technologii: `public/css/strony/technologia/nowa-strona.css`) i wpisz do niego te rodzaje reguł:
   - jeśli strona ma `NaglowekPodstrony`: najpierw regułę `.sub-hero--<wariant>`, jeśli zostawiasz `wariant`, a pod nią regułę `.sub-hero__stage` w całości (blok kodu w „Ważne przy komponentach” wyżej). Ta kolejność jest ważna: wariant nad stage, jak w `branze.css`. Te reguły stoją na samym początku pliku;
   - jeśli nagłówek ma `opisPrzyTytule` albo treść w środku (listę linków): także ich reguły (`.sub-hero__copy`, `.sub-hero__aside`, `.case-links*`, `.area-links*`), zaraz pod `.sub-hero__stage`. Dokładne linie dla każdej strony podaje tabela „Reguły nagłówka podstrony” na `/wzornik/#bloki-jednej-strony`;
   - reguły sekcji skopiowanych z innych stron: wszystkie linie, które dla danej sekcji podaje tabela na `/wzornik/` w kolumnie „Reguły do przeniesienia”. To reguły każdej klasy z HTML sekcji, nie tylko pierwszej. Dla pewności wyszukaj każdą klasę ze skopiowanego HTML w pliku CSS strony, z której pochodzi. Wklejaj je pod regułami nagłówka, w kolejności sekcji w HTML; do istniejącego pliku dopisuj na końcu;
   - reguły nowych sekcji, które piszesz sam (patrz „Budowa sekcji”): tło, odstępy, układ i proporcje ramki `stripes`. Tylko ze zmiennych.

   Reguły i HTML kopiuj znak w znak, bez „poprawiania” kolorów, jednostek czy grubości (patrz początek tego pliku). Nie kopiuj reguł z `04-bloki.css`, bo działają już wszędzie. Jeśli strona nie ma żadnych własnych stylów, usuń `css` z obiektu `strona` i nie twórz pliku.
5. **Skrypt strony:** zostaw ten, który miała strona, z której pochodzą sekcje. Jeden skrypt strony na raz. Bez filmów i karuzeli wystarczy `/js/podstrony.js`, z filmami `/js/podstrony-wariant-b.js`. Karuzela działa tylko z `/js/technologie.js` albo `/js/podstrony-o-nas.js`. Karuzela i filmy na jednej stronie: `/js/podstrony-o-nas.js`. Podstrona z `NaglowekPodstrony` albo `NaglowekTechnologii` zawsze dostaje skrypt podstron (`/js/podstrony.js`, `/js/podstrony-wariant-b.js`, `/js/podstrony-o-nas.js`, `/js/technologie.js` albo `/js/technologia-kompletacja.js`, którego używa `/technologia/kompletacja/`), nigdy `/js/strona-glowna.js` ani pustą listę: bez skryptu podstron nagłówek czeka ukryty 2,5 s, a słońce nie wschodzi. Sekcji strony głównej, które animuje `/js/strona-glowna.js` (`hero`, `tech`, `method`, `outcome`, `effect`, `calculator`, `journey`, `problems`, `before-after`, liczniki w `cases`), nie przenoś na podstrony bez pytania, bo ze skryptem podstron nie zadziałają. `.cta-band`, `.faq` i `.fit` działają też ze skryptem podstron.
6. **Menu i stopka:** link do nowej strony dodaj w `src/components/Naglowek.astro` albo `src/components/Stopka.astro` tylko wtedy, gdy prośba o to mówi, kopiując sąsiedni wpis. W stopce strona oferty idzie do kolumny „Oferta”, strona o firmie do kolumny „Aurema”. Jeśli prośba nie mówi o menu ani stopce, napisz w opisie PR, że do nowej strony nie prowadzi żaden link.
7. **Formularz:** dodaj na górze pliku import, np. `import FormularzKontakt from "../components/FormularzKontakt.astro";` (jak w `src/pages/kontakt.astro`), i wstaw `<FormularzKontakt />` albo `<FormularzPytanie />`. Pola i wysyłka działają same. Białej karty wokół formularza nie ma w stylach wspólnych: skopiuj ją razem z regułami z tamtej strony (`.contact-hero__card` z `kontakt.css` albo `.ask-card*` z `spolecznosc.css`). Style pól i skrypt `formularze.js` ładują się na każdej stronie, więc w `Uklad.astro` nic nie zmieniasz. Nowy rodzaj formularza wymaga nowego wpisu w `src/dane/formularze.json` (temat i podziękowanie, jak `kontakt` i `pytanie`) oraz kopii komponentu formularza, która go czyta.
8. **Sprawdź:** `npm run format`, `npm run build`, potem obejrzyj stronę obok `/wzornik/` na komputerze i na telefonie (poniżej 768 px szerokości). Jeśli nie masz przeglądarki (np. Codex w chmurze), wpisz w opisie PR zdanie: „Nie oglądałem tej zmiany w przeglądarce. Przed scaleniem trzeba obejrzeć stronę na komputerze i na telefonie.” i wymień adresy stron do obejrzenia.

## 4. Nowy blok, który ma być na kilku stronach

Jeśli ta sama sekcja ma stać na dwóch albo więcej stronach:

1. Zrób komponent w `src/components/bloki/` (nazwa po polsku, opis propsów na górze pliku, bez `<style>` i `<script>`).
2. Jego style przenieś do `public/css/04-bloki.css`, na koniec pliku, z krótkim komentarzem. Usuń je z plików stron, w których były, i sprawdź, czy te strony wyglądają tak samo. Uwaga: po przeniesieniu reguła ładuje się przed stylem strony, więc przy tej samej specyficzności przegra z regułami strony, z którymi wcześniej wygrywała. Zanim przeniesiesz regułę, wyszukaj w pliku każdej z tych stron inne reguły, które ustawiają te same własności tym samym elementom (np. modyfikator `--wariant` albo `& .x` w regule sekcji). Jeśli są, zostaw tę regułę w plikach stron i opisz to w komentarzu komponentu, tak jak przy `.sub-hero__stage` w `NaglowekPodstrony.astro`. W opisie PR napisz, że wygląd tych stron trzeba obejrzeć w przeglądarce.
3. Pokaż go na `/wzornik/` (`src/pages/wzornik.astro`) i dopisz do tabeli w punkcie 2 tego pliku.

## 5. Czego nie robić

- W nowych regułach nie wpisuj kolorów, rozmiarów tekstu ani odstępów na sztywno. Tylko zmienne. Reguły kopiowane z istniejących stron zostawiaj bez zmian.
- Nie zmieniaj `04-etch-baza.css`, `04-bloki.css` ani `04-etch-stopka.css`, gdy prośba dotyczy jednej strony. Te pliki działają na wszystkich stronach. Zmiana wyglądu jednej strony idzie do jej pliku w `public/css/strony/`.
- Nie przestawiaj reguł w `04-bloki.css` ani kolejności stylów w `src/layouts/Uklad.astro`. Od kolejności zależy wygląd.
- Nie dodawaj `<style>` w plikach `.astro` ani nowych `style="..."` w HTML (wyjątki: próbki na `/wzornik/` i `style="--zmienna: ..."` w HTML skopiowanym z istniejącej strony, np. `--pw` w sekcji `tech-compare` na `/technologia/skladowanie/`).
- Nie wymyślaj nowych klas, gdy pasuje istniejący blok. Nie zmieniaj nazw klas ani atrybutów `data-*`.
- Nie wstawiaj dodatkowych rysunków SVG do `WezwanieKoncowe` (`.final-cta__art`) ani drugiej sceny do nagłówka: reguły tych bloków zakładają jeden rysunek.
- Nie dodawaj fontów, ikon, bibliotek CSS ani skryptów z zewnątrz.
- Nie zmieniaj `public/css/00-*`, `11-automatic.css`, `12-*`, `13-*` ani `public/js/menu*.js`.
- Nie dodawaj `/wzornik/` do menu ani stopki i nie usuwaj z niego `robots: "noindex, nofollow"`.
