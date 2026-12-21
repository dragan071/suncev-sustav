# Sunčev sustav u 3D

Nakon preuzimanja projekta pokreni `npm ci` i `npm run build`, zatim otvori `dist/Suncev-sistem.html` u pregledniku s podrškom za WebGL 2. Sve karte, fontovi i programski kod nalaze se u datoteci pa model radi i bez interneta. Ista naredba izrađuje i `dist/Suncev-sistem.glb` za Blender i druge 3D alate: statičan model u preglednom mjerilu s odvojenim tijelima, prstenovima i putanjama osam planeta.

![Početni pogled na Sunce i svih osam planeta](dist/Pregled.jpg)

## Istraživanje

- Povuci za rotaciju. Približi ili udalji prikaz kotačićem miša ili s dva prsta.
- Klikni tijelo, njegov naziv ili stavku u **Katalogu**. Mjesece možeš odabrati i među podacima o njihovu planetu. Kosom crtom `/` otvaraš pretragu, a tipkom `H` vraćaš početni pogled.
- Klikni datum da odabereš trenutak između 1800. i 2050. Početni prikaz je 20. ožujka 2015. u 12:00 UTC. **Sada** prebacuje simulaciju na trenutačno vrijeme. Razmak zaustavlja ili nastavlja kretanje. U izborniku brzine možeš promijeniti i smjer vremena.
- U **Postavkama prikaza** prebaci se s preglednog na **Stvarno mjerilo**. Na tim udaljenostima planeti su obično manji od piksela. Pretraga i katalog dostupni su u oba prikaza.

## Sadržaj i preciznost

Sunce, svih osam planeta, Ceres, Pluton, Haumea, Makemake, Eris i 24 mjeseca:

| Matično tijelo | Mjeseci u modelu |
| --- | --- |
| Zemlja | Mjesec |
| Mars | Fobos, Deimos |
| Jupiter | Io, Europa, Ganimed, Kalisto |
| Saturn | Mimas, Enkelad, Tetija, Diona, Reja, Titan, Japet |
| Uran | Miranda, Ariel, Umbriel, Titanija, Oberon |
| Neptun | Triton |
| Pluton | Haron |
| Haumea | Namaka, Hiʻiaka |
| Eris | Disnomija |

Pregledni prikaz uvećava tijela i smanjuje razmake između putanja. Stvarno mjerilo koristi isti odnos veličina i udaljenosti za planete, Sunce i mjesece. Oznake, sjaj i čestice u pojasevima služe vidljivosti. Fizički podaci u oba prikaza koriste stvarne jedinice. AJ označava astronomsku jedinicu (oko 149,6 milijuna kilometara).

Model je namijenjen istraživanju i učenju. Planeti se kreću po približnim Keplerovim putanjama. Faze i orijentacije mjeseca su pojednostavljene, a izgled nesnimljenih područja ilustrativan. Za precizna astronomska predviđanja koristi [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/). Detalji o podacima i licencama su u [IZVORI.md](IZVORI.md).

## Razvoj

Potrebni su Node.js 22.12+ i npm. `npm ci` instalira pakete, `npm run dev` pokreće lokalni prikaz, a `npm test` provjerava orbitalne izračune. `npm run build` izrađuje obje datoteke u `dist/` i provjerava GLB pomoću alata Khronos glTF Validator. Zasebno se mogu pokrenuti `npm run build:html` i `npm run build:glb`.
