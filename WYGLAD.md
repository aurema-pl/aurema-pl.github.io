# Wygląd strony AUREMA

Zasady dla każdego, kto zmienia albo dobudowuje stronę (także dla Codexa). Wygląd przeniesiono 1:1 z WordPressa (Etch) 11.12.2026 i ma zostać taki, jaki jest. Nie poprawiamy go „przy okazji”. Zmieniamy go tylko wtedy, gdy prośba wprost dotyczy wyglądu.

**Kopia ma pierwszeństwo przed zasadami.** Zasady niżej (tylko zmienne, bez pikseli, bez `style="..."`) dotyczą nowych reguł i nowego HTML. Reguły CSS i HTML przenoszone z istniejących stron kopiuj znak w znak, także gdy mają kody kolorów albo piksele.

## 1. Zasady

### Kolory

W nowych regułach CSS pisz nazwę zmiennej, np. `color: var(--base)`, nie kod koloru. Zmienne pochodzą z `public/css/11-automatic.css` (tego pliku nie zmieniamy).

| Zmienna | Do czego |
| --- | --- |
| `--base` | tekst i nagłówki, ciemny przycisk, grube linie |
| `--base-semi-light` | tekst pomocniczy: opisy, podpisy, wstęp sekcji |
| `--base-light` | cienkie linie podziału, tekst na ciemnym tle |
| `--base-ultra-light` | tło sekcji na zmianę |
| `--base-ultra-dark` | tło ciemnych sekcji |
| `--primary` | kolor marki: pomarańczowy przycisk, kropki, słońca, cienkie akcenty |
| `--primary-semi-dark` | nadtytuł, linki w jasnych sekcjach, wyróżnione słowa |
| `--primary-light` | tło wezwania końcowego; akcenty na ciemnym tle |
| `--primary-dark` | tekst i linie na tle wezwania końcowego |
| `--neutral-ultra-light` | tło większości jasnych sekcji, tekst na ciemnym tle |
| `--white` | tło strony i kart |

Inne odcienie z palety (`--secondary`, `--neutral`, `--danger` …) prawie nie są używane. Nie wprowadzaj ich bez prośby.

### Typografia

- Jeden krój: DM Sans (pliki w `public/media/2026/11/`, deklaracja w `07-fonty.css`). Nowe teksty: grubość 400 i 600, bez kursywy, bez innych fontów.
- Rozmiary tylko ze zmiennych, rosną płynnie z szerokością ekranu: nagłówki `--h1` … `--h6`, tekst `--text-xs`, `--text-s`, `--text-m` (zwykły akapit), `--text-l`, `--text-xl`, `--text-xxl`.
- Elementy wspólne: tytuł sekcji `section-title`, wstęp `section-lead`, nadtytuł z kropką `eyebrow`, wyróżnione słowa `<span class="accent">`, przyciski `btn--primary` (wariant `btn--dark`), link ze strzałką `text-link`, zdjęcie w ramce z paskami `stripes`. Zanim użyjesz któregoś, znajdź go na istniejącej stronie (`git grep -n "eyebrow" -- src/pages`) i skopiuj razem z otoczeniem.

### Odstępy

- Między elementami: `--space-xs`, `--space-s`, `--space-m`, `--space-l`, `--space-xl`, `--space-xxl`.
- Góra i dół sekcji: `--section-space-s`, `--section-space-m`, `--section-space-l`, ustawiane w regule sekcji przez `--section-padding-block: <góra> <dół>`.
- Boki strony: `--gutter` (ustawia się samo).
- Nie wpisuj odstępów ani rozmiarów tekstu w pikselach.

### Budowa sekcji

Każda sekcja ma ten sam szkielet i klasy w stylu `blok__element--wariant`:

```html
<section data-etch-element="section" class="nazwa-sekcji">
  <div data-etch-element="container" class="nazwa-sekcji__inner">
    ...
  </div>
</section>
```

Atrybuty `data-etch-element` dają szerokość treści i marginesy. Nie usuwaj ich.

## 2. Gdzie są style

| Plik | Działa na | Co zawiera |
| --- | --- | --- |
| `public/css/04-etch-baza.css` | wszystkie strony | nagłówek, menu, wspólne zasady sekcji |
| `public/css/04-etch-stopka.css` | wszystkie strony | stopka |
| `public/css/05-etch-main.css`, `06`, `07`, `09`, `10` | wszystkie strony | zmienne Etch, fonty, ruch na podstronach, strony prawne |
| `public/css/08-formularze-aurema.css`, `12-*`, `13-*`, `14-*` | wszystkie strony | formularz kontaktowy |
| `public/css/strony/<strona>.css` | jedna strona | wszystkie sekcje tej strony |

Te same sekcje (np. `final-cta`, `cases`, `tech-hero`) mają reguły powtórzone w plikach kilku stron, bo tak budował je WordPress. Zmiana wyglądu sekcji na jednej stronie nie zmienia jej na innych. Jeśli prośba dotyczy „wszędzie”, zmień każdy plik strony, w którym ta sekcja jest (`git grep -l "final-cta" -- public/css/strony`), i wymień je w opisie pull requestu.

Kolejność stylów ustawia `src/layouts/Uklad.astro` i od niej zależy wygląd. Styl strony ładuje się po `04-etch-baza.css`, a przed `04-etch-stopka.css`.

## 3. Nowa sekcja na istniejącej stronie

1. Znajdź na stronie (tej albo innej) sekcję najbardziej podobną do tej, o którą chodzi.
2. Skopiuj jej HTML w nowe miejsce i podmień treść.
3. Jeśli sekcja pochodzi z innej strony, skopiuj też jej reguły: wyszukaj każdą klasę ze skopiowanego HTML w pliku CSS strony źródłowej i przenieś wszystkie znalezione reguły na koniec pliku CSS strony docelowej, w kolejności z oryginału.
4. Animacje: sekcje strony głównej animuje `public/js/strona-glowna.js`, sekcje podstron skrypty `public/js/podstrony-*.js`. Sekcja przeniesiona między stronami może się nie pojawić (zostaje przezroczysta, czekając na animację). Sprawdź w przeglądarce. Jeśli nie widać sekcji, zapytaj, zamiast dopisywać skrypty.

## 4. Nowa podstrona

1. **Skopiuj najbliższą stronę**, np. `src/pages/technologia/transport.astro` → `src/pages/technologia/nowa.astro`. Adres to ścieżka pliku (`/technologia/nowa/`). Przy kopiowaniu między `src/pages/` a `src/pages/technologia/` popraw ścieżki importów na górze pliku (`../` ↔ `../../`).
2. **Skopiuj jej styl**: `public/css/strony/technologia/transport.css` → `public/css/strony/technologia/nowa.css`. Potem usuń z kopii reguły sekcji, których nowa strona nie ma.
3. **Popraw obiekt `strona`** na górze pliku: `tytul` („Nazwa - AUREMA”), `opis` (jedno zdanie dla Google), `adres`, `css` (ścieżka do nowego pliku stylu). `skrypty` i `klasaBody` zostaw jak w kopiowanej stronie (z `klasaBody` możesz usunąć `page-id-…` / `postid-…`).
4. **Treść**: zostaw szkielet sekcji, podmień teksty, zdjęcia i linki. Usuń sekcje zbędne.
5. **Menu i stopka**: link dodaj tylko wtedy, gdy prośba o to mówi. Inaczej napisz w opisie pull requestu, że do nowej strony nic nie prowadzi.
6. **Sprawdź**: `npm run format`, `npm run sprawdz`, obejrzyj stronę na komputerze i w oknie węższym niż 768 px.

## 5. Czego nie robić

- Nie zmieniaj `04-etch-baza.css` ani `04-etch-stopka.css`, gdy prośba dotyczy jednej strony.
- Nie przestawiaj kolejności stylów w `src/layouts/Uklad.astro`.
- Nie dodawaj `<style>` w plikach `.astro` ani nowych `style="..."` w HTML (wyjątek: `style="--zmienna: ..."` skopiowane z istniejącej strony).
- Nie zmieniaj nazw klas ani atrybutów `data-*`.
- Nie dodawaj fontów, ikon, bibliotek CSS ani skryptów z zewnątrz.
- Nie zmieniaj `public/css/00-*`, `02-*`, `03-*`, `11-automatic.css`, `12-*`, `13-*` ani `public/js/menu*.js`.
