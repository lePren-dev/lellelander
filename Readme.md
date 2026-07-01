\# 🚀 Lunar Lander DX



En modern HTML5-version av klassiska Lunar Lander.



Spelet är skrivet helt i JavaScript utan externa bibliotek och fungerar direkt på GitHub Pages.



\## Funktioner



\- Procedurgenererad terräng

\- Flera landningsplattformar med olika poäng

\- Realistisk fysik

\- Bränsleförbrukning

\- Partikelsystem

\- Explosioner

\- Kameraföljning

\- Parallax-bakgrund

\- Mobilstyrning

\- Tangentbordsstyrning

\- Highscore

\- Statistik

\- Demoläge (AI Pilot)

\- Installationsbar PWA

\- Offline-stöd



\---



\## Styrning



\### Desktop



| Tangent | Funktion |

|----------|----------|

| A | Flytta vänster |

| D | Flytta höger |

| S | Huvudmotor |



Observera att spelet använder korrekt raketfysik.

När du trycker A används högra sidomotorn.

När du trycker D används vänstra sidomotorn.



\---



\### Mobil



Nedre delen av skärmen delas upp i tre zoner.



```

+---------+----------+---------+

| LEFT    | THRUST   | RIGHT   |

+---------+----------+---------+

```



\---



\## Mål



Landa mjukt på en plattform.



Krav:



\- Vertikal hastighet låg

\- Horisontell hastighet låg

\- Landaren upprätt



Misslyckas du exploderar landaren.



\---



\## Poäng



Stor plattform



100 poäng



Mellan



250 poäng



Liten



500 poäng



Mycket liten



1000 poäng



\---



\## Installation



Ladda upp samtliga filer till ett GitHub Repository.



Aktivera GitHub Pages.



Klart.



\---



\## Teknik



\- HTML5 Canvas

\- CSS3

\- ES6 Modules

\- SVG-grafik

\- LocalStorage

\- Service Worker

\- Manifest



Inga externa bibliotek används.



\---



\## Projektstruktur



```

lunar-lander/



assets/

&#x20;   audio/

&#x20;   images/

&#x20;   icons/



src/



&#x20;   engine/

&#x20;   physics/

&#x20;   render/

&#x20;   terrain/

&#x20;   ai/

&#x20;   ui/

&#x20;   storage/

&#x20;   audio/



index.html



style.css



manifest.json



service-worker.js



README.md

```



\---



\## Licens



MIT

