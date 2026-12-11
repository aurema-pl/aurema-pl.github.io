---
name: domena-aurema-pl
description: Przełącza domenę aurema.pl z WordPressa na stronę z tego repozytorium (GitHub Pages) albo sprawdza, czy publikacja po scaleniu do main działa. Używaj, gdy Marcin mówi o domenie, DNS, OVH, przełączeniu strony, HTTPS, „strona nie aktualizuje się po scaleniu” albo o wyłączeniu WordPressa.
---

# Domena aurema.pl i automatyczna publikacja

To jest operacja na żywej stronie i poczcie firmy. Prowadź Marcina krok po kroku, po każdym kroku czekaj na potwierdzenie. Zmiany w panelach (OVH, GitHub) klika Marcin. Ty czytasz, sprawdzasz i mówisz, co kliknąć. Hasła wpisuje tylko on.

Najważniejsza zasada: **poczta aurema.pl działa na Microsoft 365**. W strefie DNS zmieniasz tylko rekordy strony (A i AAAA dla `aurema.pl`, rekord dla `www`). Rekordów MX, TXT (SPF, weryfikacje), `autodiscover`, `selector1._domainkey`, `selector2._domainkey` i innych nie ruszasz.

## Część 1: automatyczna publikacja po scaleniu do main (sprawdź najpierw)

Publikację robi `.github/workflows/strona.yml`: każdy pull request jest budowany i sprawdzany (`build`), a po scaleniu do `main` strona sama publikuje się na GitHub Pages, po czym workflow sprawdza plik `wersja.txt` pod adresem strony.

Sprawdź po kolei (potrzebny zalogowany `gh`):

```bash
gh api repos/aurema-pl/aurema-pl.github.io/pages --jq '{build_type, cname: .cname, https: .https_enforced, url: .html_url}'
gh run list --workflow strona.yml --branch main --limit 3
curl -s https://aurema-pl.github.io/wersja.txt; echo; git rev-parse origin/main
```

- `build_type` ma być `workflow`. Jeśli nie jest: Marcin wchodzi w GitHub → repozytorium → *Settings → Pages → Build and deployment → Source* i wybiera **GitHub Actions**.
- Ostatnie przebiegi na `main` mają być `completed success`.
- Numer z `wersja.txt` ma się równać ostatniemu commitowi na `main`.
- Reguła ochrony `main` (pull request i zielony `build` są wymagane): `gh api repos/aurema-pl/aurema-pl.github.io/rulesets`. Gdyby jej nie było, opisz Marcinowi, jak ją dodać w *Settings → Rules → Rulesets* (cel: `main`, „Require a pull request before merging” z 0 zatwierdzeń, „Require status checks to pass” z checkiem `build`). Przy edycji reguły przez API zawsze podawaj `require_extra_approval_for_unattributed_changes: false`, inaczej pull requesty od Codexa mogą utknąć.

Nic więcej nie trzeba włączać: autodeploy działa od razu po scaleniu, bez ręcznego klikania.

## Część 2: przełączenie domeny (robimy raz)

### 0. Zanim zaczniemy

- Strona w repozytorium ma być taka, jak Marcin chce. Otwórz z nim https://aurema-pl.github.io/ i przejdźcie po menu.
- Ustal, gdzie jest DNS: `dig +short NS aurema.pl` (oczekiwane: serwery OVH, np. `dns*.ovh.net`). Jeśli to nie OVH, zatrzymaj się i opisz, co widzisz.
- Zapisz obecne rekordy, żeby dało się wrócić:
  ```bash
  for t in A AAAA MX TXT; do echo "== $t"; dig +short aurema.pl $t; done
  echo "== www"; dig +short www.aurema.pl
  ```
  Zapisz wynik do pliku poza repozytorium (np. na Biurku) i pokaż Marcinowi.
- Dzień wcześniej warto skrócić TTL rekordów A i `www` w OVH do 300 s (wtedy zmiana i ewentualny powrót rozchodzą się w kilka minut).

### 1. Weryfikacja domeny na GitHubie (zabezpieczenie przed przejęciem)

Marcin, jako właściciel organizacji: github.com → organizacja **aurema-pl** → *Settings → Pages → Add a domain* → wpisuje `aurema.pl`. GitHub pokaże rekord TXT o nazwie w rodzaju `_github-pages-challenge-aurema-pl` i wartość. W OVH: *Web Cloud → Nazwy domen → aurema.pl → Strefa DNS → Dodaj rekord → TXT*, subdomena dokładnie jak podał GitHub, wartość jak podał GitHub. Po kilku minutach przycisk *Verify* na GitHubie. Sprawdzenie: `dig +short TXT _github-pages-challenge-aurema-pl.aurema.pl`.

### 2. Rekordy strony w OVH

W *Strefie DNS* domeny aurema.pl:

| Rekord | Nazwa (subdomena) | Wartość |
| --- | --- | --- |
| A | (puste, sama domena) | `185.199.108.153` |
| A | (puste) | `185.199.109.153` |
| A | (puste) | `185.199.110.153` |
| A | (puste) | `185.199.111.153` |
| AAAA | (puste) | `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153` (cztery rekordy) |
| CNAME | `www` | `aurema-pl.github.io.` |

- Stare rekordy A i AAAA dla samej domeny (wskazujące na serwer WordPressa) usuń. Jeśli `www` ma rekord A, usuń go i dodaj CNAME.
- Jeśli w OVH jest włączone przekierowanie lub „multisite” dla aurema.pl albo www, zapytaj Marcina, zanim cokolwiek usuniesz.
- Nie dotykaj MX, TXT, `autodiscover` ani `*._domainkey`.

### 3. Domena w ustawieniach strony

Marcin: repozytorium `aurema-pl/aurema-pl.github.io` → *Settings → Pages → Custom domain* → `aurema.pl` → *Save*. (Plik `public/CNAME` przy publikacji przez Actions nie wystarcza, ustawienie w panelu jest konieczne.) Można też tak:

```bash
gh api -X PUT repos/aurema-pl/aurema-pl.github.io/pages -f cname=aurema.pl
```

GitHub sprawdza DNS (*DNS check successful*) i wystawia certyfikat HTTPS. Trwa to od kilku minut do doby. Gdy pole *Enforce HTTPS* stanie się aktywne, zaznacz je (albo `gh api -X PUT repos/aurema-pl/aurema-pl.github.io/pages -F https_enforced=true`).

### 4. Sprawdzenie

```bash
dig +short aurema.pl A
dig +short www.aurema.pl
curl -sI https://aurema.pl/ | head -5
curl -s https://aurema.pl/wersja.txt; echo; git rev-parse origin/main
dig +short aurema.pl MX
```

- A pokazuje cztery adresy 185.199.x.153, `www` wskazuje na `aurema-pl.github.io`.
- `https://aurema.pl/` odpowiada `200`, a `wersja.txt` równa się ostatniemu commitowi na `main`.
- MX jest taki sam jak w zapisanej kopii (poczta nienaruszona). Poproś Marcina o wysłanie i odebranie maila testowego.
- Na aurema.pl pokazuje się baner zgód Cookiebota (na aurema-pl.github.io go nie widać, bo Cookiebot ma zapisaną tylko domenę aurema.pl). Formularz kontaktowy wysyła wiadomość.

Po pierwszym scaleniu do `main` po przełączeniu workflow „Strona” sam sprawdzi `wersja.txt` już pod adresem aurema.pl.

### 5. Powrót, gdyby coś poszło źle

Przywróć w OVH zapisane wcześniej rekordy A/AAAA/`www`. W *Settings → Pages* usuń custom domain. Nic w repozytorium nie trzeba zmieniać.

### 6. Po przełączeniu

WordPress zostaje na starym hostingu, ale nikt już go nie widzi pod aurema.pl. Nie wyłączaj go od razu: niech zostanie co najmniej tydzień jako kopia. O wyłączeniu i rezygnacji z hostingu, wtyczek (Etch, WS Form, SEOPress, Cookiebot w wersji WordPress) decyduje Marcin. Konto Cookiebot, kontener Google Tag Manager i konto Albacross zostają, bo strona dalej z nich korzysta.
