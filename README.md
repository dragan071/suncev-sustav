# Sunčev sustav u 3D

Interaktivni 3D model Sunčeva sustava radi u modernom pregledniku s podrškom za WebGL 2.

**[Otvori Sunčev sustav na GitHub Pagesu](https://dragan071.github.io/suncev-sustav/)** — nije potrebna instalacija.

![Početni pogled na Sunce i svih osam planeta](dist/Pregled.jpg)

## Pokretanje i kopiranje

Ako već imaš izrađenu datoteku **`dist/Suncev-sistem.html`**, otvori je u pregledniku dvostrukim klikom. Za pokretanje nisu potrebni internet, Node.js ni naredbe `npm ci` ili `npm run build`.

Za prijenos na drugo računalo dovoljna je **samo ta HTML datoteka**: karte, fontovi i programski kod ugrađeni su u nju. Možeš kopirati i cijelu mapu projekta, ali za pregled modela ostale datoteke nisu potrebne. Ako želiš uređivati statičan 3D model u Blenderu ili drugom 3D alatu, kopiraj i `dist/Suncev-sistem.glb`.

Gotovi HTML uključen je u repozitorij, pa ga nakon kloniranja ili preuzimanja projekta možeš odmah otvoriti. GLB datoteka nije uključena; ako je želiš izraditi ili želiš obnoviti HTML nakon izmjena, pokreni u mapi projekta:

```bash
npm ci
npm run build
```

Za izradu su potrebni Node.js 22.12+ i npm; instalacija paketa zahtijeva internetsku vezu. `npm ci` obično treba pokrenuti samo prvi put ili nakon promjene ovisnosti, a `npm run build` ponovno nakon izmjena izvornog koda, podataka ili tekstura koje želiš uključiti u završne datoteke.

Korijenski **`index.html` nije samostalna verzija**: ovisi o izvornom kodu i resursima projekta. Nemoj kopirati samo njega; za samostalno pokretanje ili dijeljenje koristi `dist/Suncev-sistem.html`.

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
