# Inskick – Reaktionskedjan

**Titel:** Reaktionskedjan
**URL:** https://reaktionskedjan.shipholm.dev/
**Kort beskrivning (max 500):** Fyll i det ämne som fattas i varje led av en kemisk kedja: svavel till svavelsyra, kväveoxider till salpetersyra, surt regn som möter kalk. Varje led måste stämma atom för atom.
**Lång beskrivning:** se katalograden `fd6f5a59-44ad-4fa7-9a1a-da8d70eee8df`.
**Kategorier:** STEM · 7–9 · Öva · Alla enheter
**Lgr22:** KE.7-9.1.1 (huvud), KE.7-9.1.4
**Kortbild:** `public/kort.png` (1200×900, spelmoment: kedja 1 med två led ifyllda)
**Katalogbild (lagrad):** `/images/25446cb6b872270ca4d232bf6ecbcff3.png`
**Status:** pending – granskningsjobbet godkänner.

## Testbevis (2026-11-26)
- `node verify.cjs`: 4 kedjor, 12 steg, 12 stjärnor, 0 fel. Varje steg massbalanserat,
  rätt ämne finns i brickan och ingen annan bricka ger balans (entydig lösning).
- Lokalt: hela spelet till slutet ("Alla kedjor klara!", 12 stjärnor).
  Felvägen prövad: NaOH i stället för O₂ gav "Steg 1 stämmer inte. Rätt ämne måste bidra med två syre.",
  steget tömdes, ingen stjärna förlorad; andra felet på samma steg pulsade rätt bricka.
- Driftsatt URL: kedja 1 spelad med äkta touch (`Input.dispatchTouchEvent`) – 3 stjärnor,
  5 faktiska mp3-uppspelningar, `window.__rost` finns (33 inlästa meningar).
- 0 px scroll (båda axlarna) i 1024×768, 768×1024, 390×844, 1440×900.
- `check_app`: 15/15, 0 varningar.

## Kvar
Granskning/godkännande (timjobbet "Skolappar – granskning"). Inget hos byggjobbet.