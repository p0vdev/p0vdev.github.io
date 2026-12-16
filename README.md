# p0vdev.github.io — Roope Harjun CV & portfolio

Verkkosivu: **[p0vdev.github.io](https://p0vdev.github.io)**  
Lähdekoodi: [github.com/p0vdev/p0vdev.github.io](https://github.com/p0vdev/p0vdev.github.io)

Oma verkkoportfolio ja CV Roope Harjulle (p0vdev). Sivu on toteutettu HTML:llä, CSS:llä ja JavaScriptillä – ei frameworkkeja, ei build-vaihetta eikä JavaScript-riippuvuuksia.

## Mitä sivulla on

- **Hero** – esittely ja interaktiivinen CornePSP-keymap, joka vaihtaa kerrosta (BASE → ALT → ALT+ → NAV) automaattisesti ja pysähtyy, kun hiiri tai fokus osuu kortille. Kerrospainikkeilla voit selata kerrokset itse.
- **Profiili** – lyhyt esittely, `roope.json`-tietokortti sekä kolme osaamisaluetta: ohjelmisto, lähellä rautaa -osaaminen ja suunnittelu.
- **Projektit** – jaettu kahteen kategoriaan:
  - **Ohjelmistoa lähellä rautaa** (*Software close to hardware*): CornePSP ja Speden Peli.
  - **Pelkkää ohjelmistoa** (*Pure software*): Kaari & Akseli -konseptisivusto ja No Demo Mode -Fabric-modi.
  - Suodatinpainikkeilla voi näyttää kaikki tai vain toisen kategorian.
- **CornePSP** – oma kärkiprojektiosio:
  - kuvagalleria (OpenSCAD-renderit) ja lightbox
  - signaaliketju: oikea puoli (SAADC + 24 kytkintä) → BLE-split → vasen puoli (keymap + OLED) → tietokone
  - interaktiivinen keymap-tutkija, jossa on CornePSP v2:n neljä kerrosta (49 näppäintä + PSP-tatti)
  - teknisiä yksityiskohtia ZMK-shieldistä, analogitatista, LVGL-OLED-näytöstä ja ruuvittomasta press-fit-kotelosta
- **Osaaminen** – kielten, sulautettujen järjestelmien, ohjelmistokehityksen sekä suunnittelun ja valmistuksen työkalupakki.
- **Yhteystiedot** – sähköpostilinkki, osoitteen kopiointipainike ja GitHub.

Vanhat osoitteet `/projektit.html` ja `/ota_yhteytta.html` ohjaavat etusivun vastaaviin osioihin.

## Tiedostot

```text
.
├── index.html                     # Koko etusivu
├── projektit.html                 # Uudelleenohjaus → index.html#projektit
├── ota_yhteytta.html              # Uudelleenohjaus → index.html#yhteystiedot
├── assets/
│   ├── css/style.css              # Minimalistinen teema, komponentit, responsiivisuus, animaatiot
│   ├── js/main.js                 # Navigaatio, keymap-renderöijä, suodatin, galleria, lightbox, kopiointi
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

- **Värit, fontit ja mitat:** `assets/css/style.css` → `:root`-muuttujat.
- **Projektikortit ja tekstit:** `index.html` (projektit-kategoriat `data-category="hardware"` ja `data-category="software"`).
- **CornePSP-keymap:** `assets/js/main.js` → `LAYERS`-olio. Jokainen kerros on visualisessa järjestyksessä: kolme ensimmäistä riviä 14 näppäintä (vasen 7 + oikea 7) ja alakerta `{ left, right }` (4 + 4, joista viimeinen oikealla on `JOY`). Merkinnät:
  - tavallinen näppäin: `"Q"`
  - kerrosnäppäin (amber): `"^Alt"`, `"^Nav"`, `"^Alt+"`
  - läpinäkyvä (`&trans`): `"~"` (näyttää pohjakerroksen merkin himmeänä)
  - `JOY` piirtää PSP-tatin ja korostuu automaattisesti NAV-kerroksessa.
- **Galleria:** kuvat ja selitteet `assets/js/main.js` → `GALLERY`-lista sekä pikkukuvat `index.html`:ssä.

## Saavutettavuus ja suorituskyky

- Semanttinen rakenne, skip-linkki, näkyvät fokusrenkaat ja `aria`-määritteet (valikko, välilehdet, galleria/dialogi, ilmoitusalueet).
- Lightbox käyttää natiivia `<dialog>`-elementtiä: Esc sulkee, nuolinäppäimet vaihtavat kuvaa ja fokus palaa avaajalle.
- `prefers-reduced-motion` pysäyttää automaattisen kerrosvaihdon ja animaatiot.
- Ei ulkoisia JavaScript-kirjastoja; ainoat verkkopyynnöt ovat Google Fonts -fontit ja sivun omat kuvat.

## Kuvien alkuperä

CornePSP-kuvat ovat projektin omasta OpenSCAD-mallista (`cornepsp_v2.scad`) renderöityjä preview-kuvia, jotka on rajattu ja skaalattu verkkoa varten. Kaari & Akseli -kuvakaappaus on otettu `projects/kaari-akseli/`-demosta.

---

Päivitetty: joulukuu 2026
