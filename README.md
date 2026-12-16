# p0vdev.github.io — Roope Harjun CV & portfolio

Verkkosivu: **[p0vdev.github.io](https://p0vdev.github.io)**  
Lähdekoodi: [github.com/p0vdev/p0vdev.github.io](https://github.com/p0vdev/p0vdev.github.io)

Oma verkkoportfolio ja CV Roope Harjulle (p0vdev). Sivu on toteutettu HTML:llä, CSS:llä ja JavaScriptillä – ei frameworkkeja, ei build-vaihetta eikä JavaScript-riippuvuuksia.

## Ilme: Grafiitti & kupari

- **Värit:** lämmin grafiitinharmaa pohja (`#171513`), kupari pääaksenttina (`#d98e5a`) ja hillitty sage sivusävynä (`#9db8ab`). Ei hehkuja, liukuvärejä eikä monivärisiä korostuksia.
- **Typografia:** Fraunces (otsikot, myös kursiivi), Public Sans (leipäteksti) ja IBM Plex Mono (pienet tekniset merkinnät) Google Fontsista.
- **Rakenne:** editorial-henkinen ja kevyt – hero ilman feikki-ikkunakehyksiä, keymap omana teknisenä arkkinsa, faktat tietolistana, projektit vuorotellen kuvina ja tekstinä ohuin väliviivoin, osaaminen ja tekniikkadetaljit hairline-jaoilla sekä vastuslaskuri omana työkalunaan.

## Mitä sivulla on

- **Hero** – nimi isolla Fraunces-otsikolla ja interaktiivinen CornePSP-keymap-arkki. Keymap vaihtaa kerrosta (BASE → ALT → ALT+ → NAV → FN) automaattisesti ja pysähtyy, kun hiiri tai fokus osuu arkille. Kerrospainikkeilla voit selata kerrokset itse.
- **Profiili** – lyhyt esittely, tietolista sekä kolme osaamisaluetta: ohjelmisto, lähellä rautaa ja suunnittelu.
- **Projektit** – kaksi kategoriaa:
  - **Ohjelmistoa lähellä rautaa**: CornePSP ja Speden Peli.
  - **Pelkkää ohjelmistoa**: Kaari & Akseli -konseptisivusto.
  - Alleviivatut suodatinpainikkeet näyttävät kaikki tai vain toisen kategorian. Projektit esitetään editorial-riveinä, joissa kuva ja teksti vuorottelevat.
- **CornePSP** – oma kärkiprojektiosio:
  - kuvagalleria (OpenSCAD-renderit) ja lightbox
  - signaaliketju: oikea puoli (SAADC + 24 kytkintä) → BLE-split → vasen puoli (keymap + OLED) → tietokone
  - interaktiivinen keymap-tutkija, jossa on CornePSP v2:n viisi kerrosta: BASE, ALT, ALT+, NAV ja FN (49 näppäintä + PSP-tatti)
  - teknisiä yksityiskohtia ZMK-shieldistä, analogitatista, LVGL-OLED-näytöstä ja ruuvittomasta press-fit-kotelosta
- **Osaaminen** – kielten, sulautettujen järjestelmien, ohjelmistokehityksen sekä suunnittelun ja valmistuksen työkalupakki.
- **Vastuslaskuri** – interaktiivinen vastuksen värikoodilaskuri 4, 5 ja 6 raidan vastuksille:
  - raitojen määrä valitaan välilehdistä; värit valitaan valikoista tai napsauttamalla raidetta itse vastuksesta (myös Enter ja välilyönti toimivat)
  - tulos näyttää resistanssin (Ω / kΩ / MΩ / GΩ), toleranssin, sallitun vaihteluvälin ja laskukaavan
  - 6 raidan tilassa mukana on myös lämpötilakerroin (ppm/K)
- **Yhteystiedot** – sähköpostilinkki, osoitteen kopiointipainike ja GitHub.

Vanhat osoitteet `/projektit.html` ja `/ota_yhteytta.html` ohjaavat etusivun vastaaviin osioihin.

## Tiedostot

```text
.
├── index.html                     # Koko etusivu
├── projektit.html                 # Uudelleenohjaus → index.html#projektit
├── ota_yhteytta.html              # Uudelleenohjaus → index.html#yhteystiedot
├── assets/
│   ├── css/style.css              # Grafiitti & kupari -teema, komponentit, responsiivisuus, animaatiot
│   ├── js/main.js                 # Navigaatio, keymap-renderöijä, suodatin, galleria, lightbox, kopiointi, vastuslaskuri
│   └── img/
│       ├── favicon.svg            # Split-näppäimistön logo
│       ├── corne-*.png            # CornePSP v2 -renderit (OpenSCAD)
│       └── kaari-preview.jpg      # Kuvakaappaus Kaari & Akseli -demosta
└── projects/
    └── kaari-akseli/              # Kaari & Akseli -konseptisivuston live-demo
        ├── index.html
        ├── css/style.css
        ├── js/main.js
        └── assets/favicon.svg
```

## Kehitys ja päivitys

Sivu on täysin staattinen, joten riittää avata `index.html` selaimessa tai tarjoilla kansio millä tahansa staattisella palvelimella. GitHub Pages julkaisee `main`-haaran automaattisesti.

Hyödyllisiä muokkauskohtia:

- **Värit, fontit ja mitat:** `assets/css/style.css` → `:root`-muuttujat (`--copper`, `--sage`, `--bg`, `--surface`, fonttipinot). Fontit ladataan `index.html`:n Google Fonts -linkistä.
- **Projektirivit ja tekstit:** `index.html` (kategoriat `data-category="hardware"` ja `data-category="software"`; rivit `.proj`-luokalla).
- **CornePSP-keymap:** `assets/js/main.js` → `LAYERS`-olio (BASE, ALT, ALT+, NAV, FN). Jokainen kerros on visualisessa järjestyksessä: kolme ensimmäistä riviä 14 näppäintä (vasen 7 + oikea 7, peilattu puolisko) ja alakerta `{ left, right }` sarakkeisiin 0, 1, 5 ja 6. Vasemmalla järjestys on `Ctrl, Alt, Win, Space` ja oikealla `JOY, Nav, Bksp, Enter` – oikean puolen c6 = `JOY` on siis sisin sarake ja c0 = Enter uloin. Merkinnät:
  - tavallinen näppäin: `"Q"`
  - kerrosnäppäin (kupari): `"^Alt"`, `"^Nav"`, `"^Alt+"`, `"^FN"`
  - läpinäkyvä (`&trans`): `"~"` (näyttää pohjakerroksen merkin himmeänä)
  - `JOY` piirtää PSP-tatin ja korostuu automaattisesti NAV-kerroksessa (sage-rinkula = rullaus).
- **Galleria:** kuvat ja selitteet `assets/js/main.js` → `GALLERY`-lista sekä pikkukuvat `index.html`:ssä.
- **Vastuslaskuri:** `assets/js/main.js` → `initResistorCalculator`. Värien nimet, hex-arvot sekä kerroin-, toleranssi- ja lämpötilakerroinluvut ovat `COLORS`-oliossa; raitakohtaiset sallitut värit ja nimikkeet `BAND_ROLES`-oliossa. Kontti on `#resCalculator` `index.html`:ssä.

## Saavutettavuus ja suorituskyky

- Semanttinen rakenne, skip-linkki, näkyvät fokusrenkaat ja `aria`-määritteet (valikko, välilehdet, galleria/dialogi, ilmoitusalueet).
- Vastuslaskurin raidat ovat fokusoitavia SVG-painikkeita (Enter/välilyönti vaihtaa väriä) ja valinnat tavallisia `<select>`-kenttiä; tulos päivittyy `aria-live`-alueelle.
- Lightbox käyttää natiivia `<dialog>`-elementtiä: Esc sulkee, nuolinäppäimet vaihtavat kuvaa ja fokus palaa avaajalle.
- `prefers-reduced-motion` pysäyttää automaattisen kerrosvaihdon ja animaatiot.
- Ei ulkoisia JavaScript-kirjastoja; ainoat verkkopyynnöt ovat Google Fonts -fontit ja sivun omat kuvat.

## Kuvien alkuperä

CornePSP-kuvat ovat projektin omasta OpenSCAD-mallista (`cornepsp_v2.scad`) renderöityjä preview-kuvia, jotka on rajattu ja skaalattu verkkoa varten. Kaari & Akseli -kuvakaappaus on otettu `projects/kaari-akseli/`-demosta.

---

Päivitetty: joulukuu 2026
