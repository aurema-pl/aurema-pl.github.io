// Kontrola zbudowanej strony (katalog dist/). Bez zależności npm.
// Uruchamia ją `npm test` (po `npm run build`) oraz GitHub Actions przed każdą publikacją.
// BŁĄD zatrzymuje publikację. UWAGA tylko informuje.
// Użycie: node scripts/sprawdz.mjs [katalog]   (domyślnie dist)
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, extname, join, relative, sep } from "node:path";

const KATALOG = process.argv[2] || "dist";
const LIMIT_PLIKU_MB = 25; // GitHub odrzuca pliki powyżej 100 MB; duże filmy spowalniają stronę
const LIMIT_STRONY_MB = 900; // GitHub Pages: 1 GB na całą stronę
// Znane braki, które nie zatrzymują publikacji (pokazują się jako UWAGA). Usuń wpis, gdy brak zniknie.
const ZNANE_BRAKI = new Set([
  "/polityka-prywatnosci/#cookies", // link „Cookies” w stopce; polityka nie ma jeszcze części o cookies
]);

if (!existsSync(KATALOG)) {
  console.log(`BŁĄD   Nie ma katalogu ${KATALOG}. Najpierw uruchom: npm run build`);
  process.exit(1);
}

const bledy = [];
const uwagi = [];
const blad = (plik, tekst) => bledy.push(`${plik}: ${tekst}`);
const uwaga = (plik, tekst) => uwagi.push(`${plik}: ${tekst}`);

const pliki = [];
(function chodz(katalog) {
  for (const nazwa of readdirSync(katalog)) {
    const p = join(katalog, nazwa);
    if (statSync(p).isDirectory()) chodz(p);
    else pliki.push(p);
  }
})(KATALOG);
const nazwaPliku = (p) => relative(KATALOG, p).split(sep).join("/");

// ---------- Rozmiary ----------
let suma = 0;
for (const p of pliki) {
  const mb = statSync(p).size / 1024 / 1024;
  suma += mb;
  if (mb > LIMIT_PLIKU_MB) blad(nazwaPliku(p), `plik ma ${mb.toFixed(1)} MB (limit ${LIMIT_PLIKU_MB} MB)`);
}
if (suma > LIMIT_STRONY_MB) blad("(cała strona)", `${suma.toFixed(0)} MB, a limit GitHub Pages to 1 GB`);

// ---------- Strony HTML i ich kotwice (id="...") ----------
const strony = new Map(); // "/realizacje/" -> { plik, html, kotwice }
for (const p of pliki.filter((x) => x.endsWith(".html"))) {
  const plik = nazwaPliku(p);
  const html = readFileSync(p, "utf8");
  const adres = "/" + plik.replace(/index\.html$/, "");
  const kotwice = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  strony.set(adres, { plik, html, kotwice });
}

// Adres lokalny ("/a/b/", "/css/x.css", "../x") -> ścieżka od katalogu głównego strony
const naSciezke = (plik, url) => {
  const czysty = url.split("#")[0].split("?")[0];
  if (czysty.startsWith("/")) return czysty;
  const baza = "/" + dirname(plik).split(sep).join("/").replace(/^\.$/, "");
  return new URL(czysty, "http://x" + (baza.endsWith("/") ? baza : baza + "/")).pathname;
};
const istnieje = (sciezka) => {
  let p = join(KATALOG, decodeURI(sciezka));
  if (sciezka.endsWith("/")) p = join(p, "index.html");
  return existsSync(p) && statSync(p).isFile();
};

const ZEWNETRZNE = /^(https?:|mailto:|tel:|data:|javascript:|\/\/)/i;
function sprawdzAdres(plik, url, skad) {
  if (!url) return;
  if (/localhost|127\.0\.0\.1/i.test(url)) return blad(plik, `${skad}: adres lokalny ${url}`);
  if (/^https?:\/\/(www\.)?aurema\.pl(\/|$)/i.test(url) && skad === "link")
    uwaga(plik, `link wewnętrzny z pełnym adresem (${url}); pisz od ukośnika, np. /kontakt/`);
  if (ZEWNETRZNE.test(url)) return;
  const [bezKotwicy, kotwica] = url.split("#");
  const sciezka = bezKotwicy ? naSciezke(plik, bezKotwicy) : "/" + plik.replace(/index\.html$/, "");
  if (bezKotwicy && !istnieje(sciezka))
    return blad(plik, `${skad} prowadzi do ${url}, a takiego pliku nie ma`);
  if (bezKotwicy && !sciezka.endsWith("/") && !extname(sciezka))
    uwaga(plik, `link ${url} bez ukośnika na końcu`);
  if (kotwica && strony.has(sciezka) && !strony.get(sciezka).kotwice.has(decodeURIComponent(kotwica))) {
    const tekst = `${skad} prowadzi do ${url}, a na tej stronie nie ma elementu id="${kotwica}"`;
    if (ZNANE_BRAKI.has(`${sciezka}#${kotwica}`)) znaneBraki.add(tekst);
    else blad(plik, tekst);
  }
}

const znaneBraki = new Set();
const ZNACZNIK = /<([a-zA-Z][\w-]*)\b([^>]*)>/g;
const ATRYBUTY = /\s(href|src|poster|data-film|data-src|action)\s*=\s*"([^"]*)"/g;
const SRCSET = /\ssrcset\s*=\s*"([^"]*)"/g;
const CSS_URL = /url\(\s*['"]?([^'")]+)['"]?\s*\)/g;
const ZNACZNIKI = /\[DO (POTWIERDZENIA|UZUPEŁNIENIA)[^\]]*\]/g;
let znaczniki = 0;
let odwolania = 0;

for (const [adres, { plik, html }] of strony) {
  const bezKodu = html
    .replace(/<script[\s\S]*?<\/script>/g, "")
    .replace(/<style[\s\S]*?<\/style>/g, "")
    .replace(/<(code|pre)[\s\S]*?<\/\1>/g, "");

  for (const [, znacznik, atrybuty] of bezKodu.matchAll(ZNACZNIK))
    for (const [, atrybut, url] of atrybuty.matchAll(ATRYBUTY)) {
      odwolania++;
      sprawdzAdres(plik, url, znacznik === "a" ? "link" : `${znacznik} ${atrybut}`);
    }
  for (const [, zestaw] of bezKodu.matchAll(SRCSET))
    for (const czesc of zestaw.split(",")) {
      odwolania++;
      sprawdzAdres(plik, czesc.trim().split(/\s+/)[0], "srcset");
    }

  // <head>
  const tytuly = html.match(/<title>([^<]*)<\/title>/g) || [];
  if (tytuly.length !== 1 || /<title>\s*<\/title>/.test(tytuly[0]))
    blad(plik, "strona musi mieć dokładnie jeden niepusty <title> (pole tytul w obiekcie strona)");
  if (!/<meta name="description"/.test(html)) blad(plik, 'brak <meta name="description">');
  else if (!/<meta name="description" content="[^"]+"/.test(html))
    uwaga(plik, "pusty opis dla Google (pole opis w obiekcie strona)");
  if (!/<link rel="canonical" href="https:\/\/[^"]+"/.test(html)) blad(plik, 'brak <link rel="canonical">');
  if (!/<html[^>]*\slang="pl/.test(html)) blad(plik, 'brak lang="pl" w <html>');

  const noindex = /<meta name="robots" content="[^"]*noindex/.test(html);
  if (adres.startsWith("/wzornik/") && !noindex) blad(plik, "wzornik musi mieć robots: noindex");
  if (!adres.startsWith("/wzornik/") && noindex) uwaga(plik, "strona ma noindex, Google jej nie pokaże");

  // Treść
  const h1 = (bezKodu.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1 && !noindex) blad(plik, `strona ma ${h1} nagłówków <h1>, a powinna mieć jeden`);
  for (const [img] of bezKodu.matchAll(/<img\b[^>]*>/g)) {
    const src = img.match(/\ssrc="([^"]*)"/)?.[1] ?? "?";
    // Sam „alt” bez wartości to to samo co alt="" (zdjęcie ozdobne), tak zapisuje go Astro.
    if (!/\salt(?:=|\s|\/?>)/.test(img)) blad(plik, `zdjęcie ${src} nie ma atrybutu alt`);
    if (!/\swidth="/.test(img) || !/\sheight="/.test(img)) uwaga(plik, `zdjęcie ${src} bez width i height`);
  }

  // Pozostałości składni Astro i typowe wpadki
  const klamry = bezKodu.match(/\{\/\*|\{[A-Za-z_$][\w.$[\]'"]*\}|\{[a-z]\w*\.map\(/g);
  if (klamry) blad(plik, `w treści zostały nawiasy klamrowe: ${klamry.slice(0, 3).join(" ")}`);
  if (/\s(class:list|set:html|is:inline|client:\w+)=/.test(bezKodu))
    blad(plik, "w wyniku została dyrektywa Astro");
  if (/\[object Object\]|="undefined"|>undefined</.test(bezKodu))
    blad(plik, "w treści jest undefined albo [object Object]");
  if (/&amp;(amp|nbsp|#\d+);/.test(bezKodu))
    blad(plik, "encja wypisana dosłownie (np. &amp;nbsp;); w propsach komponentów pisz zwykły tekst");

  znaczniki += (bezKodu.replace(/<[^>]+>/g, " ").match(ZNACZNIKI) || []).length;
}

// ---------- Pliki CSS: url(...) ----------
for (const p of pliki.filter((x) => x.endsWith(".css"))) {
  const plik = nazwaPliku(p);
  const css = readFileSync(p, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  for (const [, url] of css.matchAll(CSS_URL)) {
    odwolania++;
    sprawdzAdres(plik, url, "url() w CSS");
  }
}

// ---------- Rzeczy, które muszą być ----------
if (!strony.has("/")) blad("index.html", "brak strony głównej");
for (const wymagany of ["robots.txt", "css/04-bloki.css", "js/formularze.js"])
  if (!existsSync(join(KATALOG, wymagany))) blad(wymagany, "brak pliku");

for (const z of znaneBraki) console.log("UWAGA  znany brak: " + z);
for (const u of uwagi) console.log("UWAGA  " + u);
for (const b of bledy) console.log("BŁĄD   " + b);
console.log(
  `\nSprawdzono ${strony.size} stron, ${pliki.length} plików (${suma.toFixed(0)} MB), ${odwolania} odwołań. ` +
    `Błędy: ${bledy.length}, uwagi: ${uwagi.length + znaneBraki.size}. Znaczniki [DO POTWIERDZENIA] / [DO UZUPEŁNIENIA] w treści: ${znaczniki}.`,
);
if (bledy.length) console.log("Popraw błędy i uruchom ponownie: npm run build && npm test");
process.exit(bledy.length ? 1 : 0);
