# aurema.pl

Strona firmy AUREMA. Statyczna, bez CMS, zbudowana w Astro i publikowana na GitHub Pages.

Treść zmienia się przez Codexa podłączonego do tego repozytorium. Instrukcja dla niego jest w [AGENTS.md](AGENTS.md).

## Podgląd zmian na swoim komputerze

Jednorazowo zainstaluj [Node.js](https://nodejs.org) w wersji 24 (LTS) i pobierz repozytorium (GitHub Desktop: *File → Clone repository*).

Potem za każdym razem w folderze repozytorium:

```bash
git pull
npm install
npm run dev
```

i otwórz http://localhost:4321. Strona odświeża się sama przy każdej zmianie pliku.

Żeby obejrzeć zmianę z PR przed scaleniem: w GitHub Desktop przełącz się na gałąź tego PR (*Current branch*), a podgląd sam pokaże jej wersję.

## Publikacja

Scalenie PR do `main` → GitHub Actions buduje stronę i po 1-2 minutach jest na aurema.pl. Postęp w zakładce *Actions*.
