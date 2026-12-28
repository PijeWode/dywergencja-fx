# Dywergencja FX

Analizator par walutowych oparty na różnicach rentowności obligacji 2-letnich. Pokazuje prognozy na 1–2 tygodnie i sam sprawdza, czy się sprawdziły.

- `index.html`: cała aplikacja. Notowania pobiera bezpośrednio w przeglądarce (CNBC, OECD, biquote.io).
- `dziennik.json`: prognozy zapisywane w dni sesyjne po zamknięciu giełdy w USA i rozliczane po 5 i 10 sesjach.
- `kalendarz.enc.json`: prognozy rynku do kalendarza, zaszyfrowane hasłem z sekretu `HASLO`.
- `archivo*.woff2`: krój Archivo na licencji OFL (`archivo-licencja.txt`).
- `aktualizuj.mjs` i `.github/workflows/aktualizuj.yml`: automatyczna aktualizacja i jej harmonogram.

Narzędzie do nauki, a nie porada inwestycyjna. W teście 2017–2026 trafność wyniosła 49%, czyli tyle co rzut monetą.
