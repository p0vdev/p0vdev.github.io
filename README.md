# roopeharju.cv – Roope Harjun CV ja portfolio

Verkkosivu: **[roopeharju.cv](https://roopeharju.cv)**  
Lähdekoodi: [github.com/p0vdev/p0vdev.github.io](https://github.com/p0vdev/p0vdev.github.io)

Oma verkkoportfolio ja CV Roope Harjulle (p0vdev). Sivu on toteutettu HTML:llä, CSS:llä ja JavaScriptillä – ei frameworkkeja, ei build-vaihetta eikä ulkoisia JavaScript-kirjastoja. Fontit ja kuvat tarjoillaan omasta repositoriosta.

## Ilme: Grafiitti & kupari

- **Värit:** lämmin grafiitinharmaa pohja (`#171513`), kupari pääaksenttina (`#d98e5a`) ja hillitty sage sivusävynä (`#9db8ab`). Tasainen tausta ilman hehkuja tai liukuvärejä.
- **Typografia:** Hanken Grotesk (otsikot ja leipäteksti) itse isännöitynä muuttuvana woff2-fonttina (`assets/fonts/`, SIL OFL 1.1). Keymapissa ja kaavoissa käytetään järjestelmän monospace-fonttia. Ei serif-otsikoita, kursiivia sukunimeä eikä harvennettuja versaalimerkintöjä.
- **Rakenne:** suora ja rauhallinen – hero ilman feikki-ikkunakehyksiä, keymap omana arkkinsa, faktat tavallisena tietolistana, projektit vuorotellen kuvina ja tekstinä ohuin väliviivoin, osaaminen ja tekniikan yksityiskohdat selkeinä riveinä sekä vastuslaskuri omana työkalunaan. Ei scroll-paljastusanimaatioita, scroll-palkkia eikä keinotekoista selainkehystä projektikuvissa.

## Mitä sivulla on

- **Hero** – nimi isolla Hanken Grotesk -otsikolla ja interaktiivinen CornePSP-keymap-arkki. Keymap vaihtaa kerrosta (BASE → ALT → ALT+ → NAV → FN) automaattisesti, pysähtyy kun hiiri tai fokus osuu arkille ja taukoaa, kun arkki ei ole näkyvissä. Kerrospainikkeilla voit selata kerrokset itse, ja Pysäytä/Jatka-painikkeella voit pysäyttää tai jatkaa automaattista vaihtoa (piilotettu, jos liikkeen vähentäminen on päällä).
- **Profiili** – lyhyt esittely ja tietolista: tämänhetkinen projekti, opinnot, sijainti ja GitHub.
- **Projektit** – kolme ryhmää: **Ohjelmistoa ja tekoälyä**: LocalMesh, **Pelit ja modit**: LTE:MC sekä **Ohjelmistoa lähellä rautaa**: CornePSP ja Speden Peli. Projektit esitetään riveinä, joissa kuva ja teksti vuorottelevat.
  - **LocalMesh** – paikallisesti ajettava tekoälyreititin ja agenttialusta: OpenAI- ja Anthropic-yhteensopiva proxy, kill switch -kytkin, SQLite-lokitus, MCP-työkalut ja hyväksyntäsäännöt, ajastin, muistiinpanot, paikallinen työtila ja hiekkalaatikko sekä varmuuskopiointi. Kuvituksena on SVG-kaavio arkkitehtuurista.
  - **Learn to Exist: MC (LTE:MC)** – oma selviytymis- ja etenemismodi Minecraftille (Fabric, Minecraft 26.4): sokeana ja kuurona ryömivästä alusta aistien, liikkuvuuden ja 24 solmun Polut-puun kautta elävään ekosysteemiin (44 omaa mobia, niistä 6 pomoa, ja 5 omaa biomia), Kytkentäpenkki, Kulkijan keskustelu- ja kauppasivu sekä kolmivaiheinen The Unmade -loppupomo. Kuvituksena on pelin oma loppuruutu (`assets/img/ltemc-unmade.jpg`).
- **CornePSP** – oma kärkiprojektiosio:
  - kuvagalleria (OpenSCAD-renderit WebP-kuvina) ja lightbox; kuvanvaihto häivyttyy View Transitions -rajapinnalla selaimissa, jotka tukevat sitä (ja kunnioittaa liikkeen vähentämistä)
  - signaaliketju: oikea puoli (SAADC + 24 kytkintä) → BLE-split → vasen puoli (keymap + OLED) → tietokone
  - interaktiivinen keymap-tutkija, jossa on CornePSP v2:n viisi kerrosta: BASE, ALT, ALT+, NAV ja FN (49 näppäintä + PSP-tatti)
  - teknisiä yksityiskohtia ZMK-shieldistä, analogitatista, LVGL-OLED-näytöstä ja ruuvittomasta press-fit-kotelosta
- **Osaaminen** – kielet, sulautetut järjestelmät, tekoäly ja agentit, ohjelmointi ja työkalut sekä elektroniikka ja valmistus tavallisina riveinä ilman siruja tai kortteja.
- **Vastuslaskuri** – interaktiivinen vastuksen värikoodilaskuri 4, 5 ja 6 raidan vastuksille kahteen suuntaan:
  - **Väreistä arvo:** raitojen määrä valitaan välilehdistä; värit valitaan valikoista tai klikkaamalla raidetta itse vastuksesta (myös Enter ja välilyönti toimivat). Jokaisen valinnan alla kerrotaan, miten se vaikuttaa: esimerkiksi "1. numero: keltainen = 4.", "Punainen kertoo arvon 100-kertaiseksi." tai "Kulta sallii ±5 % poikkeaman."
  - **Arvosta värit:** kirjoita resistanssi (esim. `4,7k`, `4700`, `220R`, `1M`, `4k7`, `R47`) ja valitse raitamäärä. Laskuri valitsee lähimmän värikoodin, piirtää vastuksen ja näyttää värit, arvon, eron pyyntöön sekä laskukaavan. 4 raitaa antaa ±5 % (kulta), 5 ja 6 raitaa ±1 % (ruskea) ja 6 raitaa lisäksi 100 ppm/K:n lämpötilakertoimen.
  - Värikoodin alueet: 4 raitaa 0,1 Ω – 99 GΩ, 5 ja 6 raitaa 1 Ω – 999 GΩ. Virheellinen syöte ja alueen ulkopuolinen arvo näytetään selkeinä virheilmoituksina.
  - Tulos näyttää resistanssin (Ω / kΩ / MΩ / GΩ), toleranssin, sallitun vaihteluvälin ja laskukaavan; 6 raidan tilassa myös lämpötilakertoimen (ppm/K).
- **Yhteystiedot** – sähköpostilinkki, osoitteen kopiointipainike, **Tallenna PDF** -painike (avaa selaimen tulostuksen) ja GitHub. Tulostustyylit tekevät sivusta kaksisivuisen vaalean CV:n: navigaatio, interaktiiviset osiot ja galleriat piilotetaan, mutta profiili, projektit, osaaminen ja yhteystiedot säilyvät.

## Tiedostot

```text
.
├── index.html                     # Koko etusivu
├── 404.html                       # Oma 404-sivu samalla teemalla
├── robots.txt                     # Sallii indeksoinnin, osoittaa sitemapiin
├── sitemap.xml                    # Sivukartta (roopeharju.cv)
├── CNAME                          # roopeharju.cv
├── assets/
│   ├── css/style.css              # Grafiitti & kupari -teema, komponentit, responsiivisuus, tulostus
│   ├── js/main.js                 # Navigaatio, keymap-renderöijä, galleria, lightbox, kopiointi, tulostus, vastuslaskuri
│   ├── fonts/
│   │   ├── hanken-grotesk-latin-wght.woff2      # Hanken Grotesk 400–700 (latin)
│   │   ├── hanken-grotesk-latin-ext-wght.woff2  # Hanken Grotesk 400–700 (latin-ext)
│   │   └── OFL.txt                # SIL Open Font License 1.1
│   └── img/
│       ├── favicon.svg            # Split-näppäimistön logo
│       ├── corne-*.webp           # CornePSP v2 -renderit selaimeen (OpenSCAD)
│       ├── corne-*.png            # CornePSP-renderien PNG-lähteet / og:image
│       └── ltemc-unmade.jpg       # Learn to Exist: MC -modin loppuruutu
```

## Kehitys ja päivitys

Sivu on täysin staattinen, joten riittää avata `index.html` selaimessa tai tarjoilla kansio millä tahansa staattisella palvelimella. GitHub Pages julkaisee `main`-haaran automaattisesti osoitteeseen `roopeharju.cv` (`CNAME`-tiedosto). Sivun canonical- ja Open Graph -osoitteet osoittavat domainiin `https://roopeharju.cv/`.

Hyödyllisiä muokkauskohtia:

- **Värit, fontit ja mitat:** `assets/css/style.css` → `:root`-muuttujat (`--copper`, `--sage`, `--bg`, `--surface`, `--font-display`, `--font-body`, `--font-mono`). Hanken Grotesk on itse isännöity muuttuva fontti: `@font-face` `assets/css/style.css`:n alussa ja `preload` `index.html`:ssä; `--font-mono` on järjestelmän monospace-pino.
- **Projektirivit ja tekstit:** `index.html` (rivit `.proj`-luokalla). LocalMesh-kuvitus on `.mesh-art`-SVG ja sen tyylit ovat `assets/css/style.css` → `.media--mesh` / `.mesh-art`. LTE:MC:n kuva on `assets/img/ltemc-unmade.jpg` (pelin loppuruutu, reunat häivytetty taustaan) ja sen tyylit `assets/css/style.css` → `.media--ltemc`.
- **CornePSP-keymap:** `assets/js/main.js` → `LAYERS`-olio (BASE, ALT, ALT+, NAV, FN). Jokainen kerros on visualisessa järjestyksessä: kolme ensimmäistä riviä 14 näppäintä (vasen 7 + oikea 7, peilattu puolisko) ja alakerta `{ left, right }` sarakkeisiin 0, 1, 5 ja 6. Vasemmalla järjestys on `Ctrl, Alt, Win, Space` ja oikealla `JOY, Nav, Bksp, Enter` – oikean puolen c6 = `JOY` on siis sisin sarake ja c0 = Enter uloin. Merkinnät:
  - tavallinen näppäin: `"Q"`
  - kerrosnäppäin (kupari): `"^Alt"`, `"^Nav"`, `"^Alt+"`, `"^FN"`
  - läpinäkyvä (`&trans`): `"~"` (näyttää pohjakerroksen merkin himmeänä)
  - `JOY` piirtää PSP-tatin ja korostuu automaattisesti NAV-kerroksessa (sage-rinkula = rullaus).
- **Galleria:** kuvat ja selitteet `assets/js/main.js` → `GALLERY`-lista (WebP-kuvat) sekä pikkukuvat `index.html`:ssä. Kuvanvaihto käyttää `document.startViewTransition`-rajapintaa, jos se on käytettävissä ja liike ei ole vähennetty.
- **Vastuslaskuri:** `assets/js/main.js` → `initResistorCalculator`. Värien nimet, hex-arvot sekä kerroin-, toleranssi- ja lämpötilakerroinluvut ovat `COLORS`-oliossa; raitakohtaiset sallitut värit, nimikkeet ja apuritekstit `BAND_ROLES`- ja `roleHelp`-rakenteissa. `parseResistance` lukee syötteen (ohmit, k/M/G-etuliitteet, RKM-merkinnät ja `ohm`/`Ω`-päätteet), `findClosestResistor` valitsee lähimmän värikoodin ja `setCalcMode` vaihtaa "Väreistä arvo"- ja "Arvosta värit" -tilojen välillä. Kontti on `#resCalculator` `index.html`:ssä; syöte on `#resEncode`-lomakkeessa ja tulos `#resResultEncode`-paneelissa. Kuudennen raidan valinnan näkyvä nimi on "Lämpötila" ja `aria-label` "Lämpötilakerroin".

## Saavutettavuus ja suorituskyky

- Semanttinen rakenne, skip-linkki, näkyvät fokusrenkaat ja `aria`-määritteet (valikko, välilehdet, galleria/dialogi, ilmoitusalueet). Aktiivinen valikkokohta saa `aria-current="location"`-määreen sekä työpöytä- että mobiilivalikossa.
- Mobiilivalikko on oma `<nav>`-alue: avattaessa taustan `<main>` ja footer muuttuvat `inert`-tilaan, taustan vieritys lukitaan, Esc tai klikkaus valikon ulkopuolelle sulkee valikon ja palauttaa fokuksen valikkopainikkeeseen.
- Vastuslaskurin raidat ovat fokusoitavia SVG-painikkeita (Enter/välilyönti vaihtaa väriä) ja valinnat tavallisia `<select>`-kenttiä, jotka on kytketty apuriteksteihin `aria-describedby`-määritteellä. "Arvosta värit" -tilassa syöte on oma lomakekenttänsä, virheet ilmoitetaan `role="alert"`-alueella ja valmis vastus on staattinen `role="img"`-SVG. Tulos päivittyy `aria-live`-alueelle.
- Lightbox käyttää natiivia `<dialog>`-elementtiä: Esc sulkee, nuolinäppäimet vaihtavat kuvaa ja fokus palaa avaajalle.
- `prefers-reduced-motion` pysäyttää automaattisen kerrosvaihdon, View Transitions -häivytykset ja animaatiot; `prefers-reduced-transparency` tekee lasittuneesta headerista ja valikosta peittävät; `prefers-contrast: more` vahvistaa reunoja ja tekstiä. Interaktiiviset kohteet ovat vähintään 24 × 24 px (WCAG 2.2).
- Tulostustyylit (`@media print`) tekevät sivusta kaksisivuisen, mustavalkoiseen tulostukseen sopivan CV:n.
- Ei ulkoisia JavaScript-kirjastoja eikä kolmannen osapuolen verkkopyyntöjä: fontit, CSS, JS ja kuvat tulevat omalta domainilta. Fontti esiladataan (`preload`), CornePSP-kuvat ovat WebP-muodossa, gallerian pääkuva ja pikkukuvat latautuvat laiskasti ja kuvilla on `decoding="async"` sekä mitat.
- Hakukoneita ja jakamista varten: canonical, Open Graph- ja Twitter-kortit, JSON-LD (`ProfilePage` + `Person`), `robots.txt`, `sitemap.xml` ja teeman mukainen `404.html`.

## Kuvien alkuperä

CornePSP-kuvat ovat projektin omasta OpenSCAD-mallista (`cornepsp_v2.scad`) renderöityjä preview-kuvia, jotka on rajattu ja skaalattu verkkoa varten.

---

Päivitetty: joulukuu 2026
