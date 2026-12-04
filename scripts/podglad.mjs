// Podgląd zmian: porównuje wygląd dwóch zbudowanych wersji strony (przed zmianą i po zmianie)
// na komputerze i na telefonie. Zapisuje zrzuty zmienionych stron i gotowy komentarz do PR.
// Uruchamia go workflow .github/workflows/podglad.yml. Strony publicznej nie dotyka.
//
// Użycie: node scripts/podglad.mjs <dist przed> <dist po> <katalog wyjściowy> [adres obrazów]
// Wymaga Playwrighta poza zależnościami repo: zmienna PW_KATALOG wskazuje katalog, w którym jest
// node_modules/playwright (albo playwright-core). Opcjonalnie PW_PRZEGLADARKA: ścieżka do Chromium.
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { extname, join, relative, sep } from "node:path";

const [PRZED, PO, WYJSCIE, ADRES_OBRAZOW = "."] = process.argv.slice(2);
if (!PRZED || !PO || !WYJSCIE) {
  console.error(
    "Użycie: node scripts/podglad.mjs <dist przed> <dist po> <katalog wyjściowy> [adres obrazów]",
  );
  process.exit(2);
}

const wymagaj = createRequire(join(process.env.PW_KATALOG || process.cwd(), "x.js"));
let chromium;
try {
  ({ chromium } = wymagaj("playwright"));
} catch {
  ({ chromium } = wymagaj("playwright-core"));
}

const EKRANY = [
  { nazwa: "komputer", etykieta: "Komputer", szerokosc: 1440, wysokosc: 900 },
  { nazwa: "telefon", etykieta: "Telefon", szerokosc: 390, wysokosc: 844 },
];
const MAKS_STRON_ZE_ZRZUTAMI = 6; // reszta zmienionych stron jest tylko wymieniona
const MAKS_WYCINKOW = 2; // na stronę i ekran
// Przeglądarka nie umie porównać obrazu wyższego niż 65 535 px (wynik byłby pusty), więc dłuższe
// strony porównujemy do tej wysokości i piszemy o tym w komentarzu.
const MAKS_WYSOKOSC = Number(process.env.PODGLAD_MAKS_WYSOKOSC) || 60000;
const GORA_NOWEJ_STRONY = 1600; // tyle pikseli nowej strony widać w komentarzu, reszta pod linkiem
const TYPY = {
  html: "text/html; charset=utf-8",
  css: "text/css; charset=utf-8",
  js: "text/javascript; charset=utf-8",
  json: "application/json",
  webp: "image/webp",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  svg: "image/svg+xml",
  woff2: "font/woff2",
  pdf: "application/pdf",
  txt: "text/plain; charset=utf-8",
  ico: "image/x-icon",
};
// Bez animacji i przejść, żeby dwa zrzuty tej samej strony zawsze wyszły identyczne.
const CSS_BEZ_RUCHU =
  "*,*::before,*::after{transition:none!important;animation-duration:0s!important;animation-delay:0s!important}" +
  "html{scroll-behavior:auto!important}";

// Adresy stron w katalogu dist: "/", "/kontakt/", "/technologia/transport/".
const stronyW = (katalog) => {
  const wynik = [];
  (function chodz(k) {
    for (const nazwa of readdirSync(k)) {
      const p = join(k, nazwa);
      if (statSync(p).isDirectory()) chodz(p);
      else if (nazwa === "index.html") wynik.push("/" + relative(katalog, k).split(sep).join("/"));
    }
  })(katalog);
  return wynik.map((a) => (a.endsWith("/") ? a : a + "/")).sort();
};

async function kontekst(przegladarka, katalog, ekran) {
  const ctx = await przegladarka.newContext({
    viewport: { width: ekran.szerokosc, height: ekran.wysokosc },
    deviceScaleFactor: 1,
    reducedMotion: "reduce",
  });
  // Strona jest podawana prosto z katalogu dist; nic nie idzie do internetu.
  await ctx.route("**/*", (zadanie) => {
    const u = new URL(zadanie.request().url());
    if (u.hostname !== "strona.test" || u.pathname.endsWith(".mp4")) return zadanie.abort();
    let p = join(katalog, decodeURIComponent(u.pathname));
    if (u.pathname.endsWith("/")) p = join(p, "index.html");
    if (!existsSync(p) || statSync(p).isDirectory()) return zadanie.fulfill({ status: 404, body: "brak" });
    zadanie.fulfill({
      status: 200,
      contentType: TYPY[extname(p).slice(1).toLowerCase()] || "application/octet-stream",
      body: readFileSync(p),
    });
  });
  // Zdjęcia „lazy” ładujemy od razu, inaczej raz są na zrzucie, a raz nie.
  await ctx.addInitScript(() => {
    new MutationObserver((zmiany) =>
      zmiany.forEach((z) =>
        z.addedNodes.forEach((w) => {
          if (w.tagName === "IMG") w.loading = "eager";
        }),
      ),
    ).observe(document, { childList: true, subtree: true });
  });
  return ctx;
}

async function zrzut(strona, adres) {
  const odpowiedz = await strona.goto("http://strona.test" + adres, { waitUntil: "networkidle" });
  if (!odpowiedz || odpowiedz.status() !== 200) return null;
  await strona.addStyleTag({ content: CSS_BEZ_RUCHU });
  await strona.evaluate(async () => {
    const czekaj = (ms) => new Promise((r) => setTimeout(r, ms));
    const H = document.documentElement.scrollHeight;
    for (let y = 0; y < H; y += 700) {
      scrollTo(0, y);
      await czekaj(60);
    }
    scrollTo(0, H);
    await czekaj(800);
    scrollTo(0, 0);
    await czekaj(800);
    await document.fonts.ready;
    await Promise.race([
      Promise.all(
        [...document.images].map((i) =>
          i.complete
            ? 0
            : new Promise((r) => {
                i.onload = i.onerror = r;
              }),
        ),
      ),
      czekaj(15000),
    ]);
    await Promise.all([...document.images].map((i) => i.decode().catch(() => 0)));
    await czekaj(400);
  });
  const wysokosc = await strona.evaluate(() => document.documentElement.scrollHeight);
  const obciete = wysokosc > MAKS_WYSOKOSC;
  // Szerokość wycinka podajemy z zapasem: Playwright sam przytnie ją do szerokości strony.
  const png = await strona.screenshot({
    fullPage: true,
    type: "png",
    ...(obciete ? { clip: { x: 0, y: 0, width: 100000, height: MAKS_WYSOKOSC } } : {}),
  });
  return { png, obciete };
}

// Porównanie dwóch zrzutów w przeglądarce (canvas): pasy wierszy, które się różnią, i wycinki obu wersji.
async function porownaj(pomocnicza, a, b, maksWycinkow) {
  return pomocnicza.evaluate(
    async ({ a, b, maksWycinkow }) => {
      const obraz = async (b64) => {
        const bajty = Uint8Array.from(atob(b64), (z) => z.charCodeAt(0));
        return createImageBitmap(new Blob([bajty], { type: "image/png" }));
      };
      const naB64 = async (plotno, jakosc) => {
        const blob = await plotno.convertToBlob({ type: "image/jpeg", quality: jakosc });
        const bajty = new Uint8Array(await blob.arrayBuffer());
        let s = "";
        for (let i = 0; i < bajty.length; i += 32768)
          s += String.fromCharCode(...bajty.subarray(i, i + 32768));
        return btoa(s);
      };
      const [A, B] = [await obraz(a), await obraz(b)];
      const szer = Math.min(A.width, B.width);
      const wys = Math.min(A.height, B.height);
      const piksele = (o) => {
        const c = new OffscreenCanvas(szer, wys);
        const k = c.getContext("2d", { willReadFrequently: true });
        k.drawImage(o, 0, 0);
        return k.getImageData(0, 0, szer, wys).data;
      };
      const [pa, pb] = [piksele(A), piksele(B)];
      const rozne = [];
      for (let y = 0; y < wys; y++) {
        const start = y * szer * 4;
        const koniec = start + szer * 4;
        let inny = false;
        for (let i = start; i < koniec; i++)
          if (pa[i] !== pb[i]) {
            inny = true;
            break;
          }
        if (inny) rozne.push(y);
      }
      // Różna szerokość (np. strona zaczęła się przewijać w bok): to też zmiana, od samej góry.
      if (A.width !== B.width && rozne[0] !== 0) rozne.unshift(0);
      // Różna wysokość strony: wszystko poniżej krótszej wersji też jest zmianą.
      if (A.height !== B.height && rozne[rozne.length - 1] !== wys - 1) rozne.push(wys - 1);
      // Wiersze -> pasy (przerwa do 160 px łączy się w jeden pas)
      const pasy = [];
      for (const y of rozne) {
        const ostatni = pasy[pasy.length - 1];
        if (ostatni && y - ostatni[1] <= 160) ostatni[1] = y;
        else pasy.push([y, y]);
      }
      const wytnij = async (o, od, ile) => {
        const h = Math.max(1, Math.min(ile, o.height - od));
        const c = new OffscreenCanvas(o.width, h);
        c.getContext("2d").drawImage(o, 0, od, o.width, h, 0, 0, o.width, h);
        return naB64(c, 0.82);
      };
      const wycinki = [];
      for (const [od, doY] of pasy.slice(0, maksWycinkow)) {
        const gora = Math.max(0, od - 80);
        const ile = Math.min(doY - od + 160, 1400);
        wycinki.push({
          procent: Math.round((od / Math.max(1, wys)) * 100),
          przed: gora < A.height ? await wytnij(A, gora, ile) : null,
          po: gora < B.height ? await wytnij(B, gora, ile) : null,
        });
      }
      const cala = async (o) => {
        const c = new OffscreenCanvas(o.width, o.height);
        c.getContext("2d").drawImage(o, 0, 0);
        return naB64(c, 0.7);
      };
      return {
        pasy: pasy.length,
        wysokosci: [A.height, B.height],
        szerokosci: [A.width, B.width],
        wycinki,
        przed: pasy.length ? await cala(A) : null,
        po: pasy.length ? await cala(B) : null,
      };
    },
    { a: a.toString("base64"), b: b.toString("base64"), maksWycinkow },
  );
}

// Zrzut PNG -> JPEG (mniejszy plik do komentarza): cała strona i sama góra strony.
const naJpeg = (pomocnicza, png, wysokoscGory) =>
  pomocnicza.evaluate(
    async ({ b64, wysokoscGory }) => {
      const bajty = Uint8Array.from(atob(b64), (z) => z.charCodeAt(0));
      const o = await createImageBitmap(new Blob([bajty], { type: "image/png" }));
      const jpeg = async (wysokosc) => {
        const c = new OffscreenCanvas(o.width, wysokosc);
        c.getContext("2d").drawImage(o, 0, 0);
        const blob = await c.convertToBlob({ type: "image/jpeg", quality: 0.7 });
        const t = new Uint8Array(await blob.arrayBuffer());
        let s = "";
        for (let i = 0; i < t.length; i += 32768) s += String.fromCharCode(...t.subarray(i, i + 32768));
        return btoa(s);
      };
      return { cala: await jpeg(o.height), gora: await jpeg(Math.min(o.height, wysokoscGory)) };
    },
    { b64: png.toString("base64"), wysokoscGory },
  );

const slug = (adres) => adres.replace(/^\/|\/$/g, "").replace(/\//g, "_") || "strona-glowna";
const zapisz = (nazwa, b64) => {
  writeFileSync(join(WYJSCIE, nazwa), Buffer.from(b64, "base64"));
  return `${ADRES_OBRAZOW}/${nazwa}`;
};
const obrazek = (url, szer, cel = url) =>
  url ? `<a href="${cel}"><img src="${url}" width="${szer}"></a>` : "(brak)";

(async () => {
  mkdirSync(WYJSCIE, { recursive: true });
  const [stronyPrzed, stronyPo] = [stronyW(PRZED), stronyW(PO)];
  const wspolne = stronyPo.filter((s) => stronyPrzed.includes(s));
  const nowe = stronyPo.filter((s) => !stronyPrzed.includes(s));
  const usuniete = stronyPrzed.filter((s) => !stronyPo.includes(s));

  const przegladarka = await chromium.launch(
    process.env.PW_PRZEGLADARKA ? { executablePath: process.env.PW_PRZEGLADARKA } : {},
  );
  const zmienione = new Map(); // adres -> [{ ekran, wynik }]
  const noweZrzuty = new Map(); // adres -> [{ ekran, url, cala }]
  const obciete = new Set(); // strony dłuższe niż MAKS_WYSOKOSC
  const bledy = new Set(); // strony, których nie udało się porównać
  let obrazy = 0;

  for (const ekran of EKRANY) {
    const [ctxA, ctxB] = [
      await kontekst(przegladarka, PRZED, ekran),
      await kontekst(przegladarka, PO, ekran),
    ];
    const [stronaA, stronaB, pomocnicza] = [await ctxA.newPage(), await ctxB.newPage(), await ctxB.newPage()];
    for (const adres of wspolne) {
      // Błąd na jednej stronie nie może zabrać podglądu pozostałych.
      try {
        const [a, b] = [await zrzut(stronaA, adres), await zrzut(stronaB, adres)];
        if (!a || !b) throw new Error("strona nie odpowiedziała");
        if (a.obciete || b.obciete) obciete.add(adres);
        if (a.png.equals(b.png)) {
          console.log(`bez zmian   ${ekran.nazwa} ${adres}`);
          continue;
        }
        const wynik = await porownaj(pomocnicza, a.png, b.png, MAKS_WYCINKOW);
        if (!wynik.pasy) {
          console.log(`bez zmian   ${ekran.nazwa} ${adres}`);
          continue;
        }
        console.log(`ZMIANA      ${ekran.nazwa} ${adres} (miejsc: ${wynik.pasy})`);
        if (!zmienione.has(adres)) zmienione.set(adres, []);
        zmienione.get(adres).push({ ekran, wynik });
      } catch (blad) {
        console.log(`BŁĄD        ${ekran.nazwa} ${adres}: ${blad.message.split("\n")[0]}`);
        bledy.add(adres);
      }
    }
    for (const adres of nowe) {
      try {
        const b = await zrzut(stronaB, adres);
        if (!b) throw new Error("strona nie odpowiedziała");
        if (b.obciete) obciete.add(adres);
        console.log(`NOWA        ${ekran.nazwa} ${adres}`);
        const jpg = await naJpeg(pomocnicza, b.png, GORA_NOWEJ_STRONY);
        if (!noweZrzuty.has(adres)) noweZrzuty.set(adres, []);
        noweZrzuty.get(adres).push({
          ekran,
          url: zapisz(`${slug(adres)}-${ekran.nazwa}-nowa-gora.jpg`, jpg.gora),
          cala: zapisz(`${slug(adres)}-${ekran.nazwa}-nowa.jpg`, jpg.cala),
        });
        obrazy += 2;
      } catch (blad) {
        console.log(`BŁĄD        ${ekran.nazwa} ${adres}: ${blad.message.split("\n")[0]}`);
        bledy.add(adres);
      }
    }
    await ctxA.close();
    await ctxB.close();
  }
  await przegladarka.close();

  // ---------- Komentarz do PR ----------
  const k = ["<!-- podglad-zmian -->", "## Podgląd zmian na stronie", ""];
  const lista = (adresy) => adresy.map((a) => `\`${a}\``).join(", ");
  if (!zmienione.size && !nowe.length && !usuniete.length && !bledy.size) {
    k.push(
      `Ta zmiana **nie zmienia wyglądu żadnej z ${wspolne.length} stron** (na komputerze ani na telefonie).`,
      "",
      "Tak bywa, gdy zmiana dotyczy opisu strony dla Google, plików do pobrania, formularza albo instrukcji w repozytorium. Jeśli miało się zmienić coś widocznego, napisz Codexowi, że na stronie nic się nie zmieniło.",
    );
  } else {
    const czesci = [];
    if (zmienione.size)
      czesci.push(
        `zmienia wygląd **${zmienione.size} z ${wspolne.length}** stron: ${lista([...zmienione.keys()])}`,
      );
    if (nowe.length) czesci.push(`dodaje strony: ${lista(nowe)}`);
    if (usuniete.length) czesci.push(`**usuwa** strony: ${lista(usuniete)}`);
    k.push(
      czesci.length
        ? `Ta zmiana ${czesci.join("; ")}.`
        : "Nie udało się ustalić, co zmienia ta zmiana (szczegóły niżej).",
    );
    const bezZmian = wspolne.length - zmienione.size;
    if (bezZmian) k.push(`Pozostałe strony (${bezZmian}) wyglądają dokładnie tak jak teraz.`);
    k.push(
      "",
      `**Zanim klikniesz „Merge pull request”:** obejrzyj zrzuty poniżej.${zmienione.size ? " Po lewej jest strona taka jak teraz, po prawej po zmianie." : ""} Jeśli zmieniło się coś, o co nie było prośby, albo coś wygląda źle, nie scalaj, tylko napisz Codexowi, co poprawić. Kliknięcie w obrazek otwiera go w pełnym rozmiarze.`,
    );
    let pokazane = 0;
    for (const [adres, wpisy] of zmienione) {
      if (pokazane++ >= MAKS_STRON_ZE_ZRZUTAMI) continue;
      k.push("", `### Strona \`${adres}\``);
      for (const { ekran, wynik } of wpisy) {
        const szer = ekran.nazwa === "telefon" ? 260 : 420;
        const cPrzed = zapisz(`${slug(adres)}-${ekran.nazwa}-teraz.jpg`, wynik.przed);
        const cPo = zapisz(`${slug(adres)}-${ekran.nazwa}-po-zmianie.jpg`, wynik.po);
        obrazy += 2;
        k.push(
          "",
          `**${ekran.etykieta}** (zmienionych miejsc: ${wynik.pasy})`,
          "",
          "| Teraz | Po zmianie |",
          "| --- | --- |",
        );
        wynik.wycinki.forEach((w, i) => {
          const uA = w.przed
            ? zapisz(`${slug(adres)}-${ekran.nazwa}-miejsce${i + 1}-teraz.jpg`, w.przed)
            : null;
          const uB = w.po
            ? zapisz(`${slug(adres)}-${ekran.nazwa}-miejsce${i + 1}-po-zmianie.jpg`, w.po)
            : null;
          obrazy += (uA ? 1 : 0) + (uB ? 1 : 0);
          k.push(`| ${obrazek(uA, szer)} | ${obrazek(uB, szer)} |`);
        });
        if (wynik.pasy > wynik.wycinki.length)
          k.push(
            "",
            `Pokazane są pierwsze ${wynik.wycinki.length} miejsca. Wszystkie widać na zrzutach całej strony.`,
          );
        if (wynik.wysokosci[0] !== wynik.wysokosci[1])
          k.push("", "Strona zmieniła długość, więc wszystko poniżej pierwszej zmiany jest przesunięte.");
        if (wynik.szerokosci[0] !== wynik.szerokosci[1])
          k.push(
            "",
            `**Uwaga:** strona zmieniła szerokość (${wynik.szerokosci[0]} → ${wynik.szerokosci[1]} px). Jeśli po zmianie jest szersza niż ekran, coś wystaje w bok i stronę trzeba przewijać na boki. Poproś Codexa o poprawkę.`,
          );
        k.push("", `Cała strona: [teraz](${cPrzed}) · [po zmianie](${cPo})`);
      }
    }
    if (zmienione.size > MAKS_STRON_ZE_ZRZUTAMI)
      k.push(
        "",
        `Zrzuty pokazują pierwsze ${MAKS_STRON_ZE_ZRZUTAMI} strony. Zmiana dotyka aż ${zmienione.size} stron, czyli pewnie części wspólnej (menu, stopka, wspólny blok albo styl). Upewnij się, że o to chodziło.`,
      );
    for (const [adres, wpisy] of noweZrzuty) {
      k.push("", `### Nowa strona \`${adres}\``, "", "| Komputer | Telefon |", "| --- | --- |");
      const kom = wpisy.find((w) => w.ekran.nazwa === "komputer");
      const tel = wpisy.find((w) => w.ekran.nazwa === "telefon");
      k.push(`| ${obrazek(kom?.url, 420, kom?.cala)} | ${obrazek(tel?.url, 260, tel?.cala)} |`);
      const cale = [kom && `[komputer](${kom.cala})`, tel && `[telefon](${tel.cala})`].filter(Boolean);
      k.push("", `Widać górę strony. Cała strona: ${cale.join(" · ")}`);
    }
    if (bledy.size)
      k.push(
        "",
        `**Uwaga:** nie udało się zrobić podglądu stron: ${lista([...bledy])}. Nie scalaj, dopóki administrator tego nie sprawdzi.`,
      );
    if (obciete.size)
      k.push(
        "",
        `Strony ${lista([...obciete])} są bardzo długie, więc porównanie obejmuje ich pierwsze ${MAKS_WYSOKOSC} px.`,
      );
  }
  k.push(
    "",
    "<sub>Ten komentarz powstaje automatycznie i odświeża się po każdej poprawce w tym PR.</sub>",
    "",
  );
  writeFileSync(join(WYJSCIE, "komentarz.md"), k.join("\n"));
  writeFileSync(
    join(WYJSCIE, "wynik.json"),
    JSON.stringify(
      { zmienione: [...zmienione.keys()], nowe, usuniete, bledy: [...bledy], obciete: [...obciete], obrazy },
      null,
      2,
    ),
  );
  console.log(
    `\nZmienione strony: ${zmienione.size}, nowe: ${nowe.length}, usunięte: ${usuniete.length}, obrazy: ${obrazy}`,
  );
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
