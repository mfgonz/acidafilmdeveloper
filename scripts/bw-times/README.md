# B&W development times

`src/data/bw/times.ts` is generated from the manufacturers' own datasheets. Don't edit it by hand.

1. Download the PDFs listed in `src/data/bw/sources.ts` into one folder (`sheets/`), with these names:
   `Film-processing-chart-.pdf`, `ilford-powder-2024.pdf`, `ilfotec-hc-2025.pdf`, `ddx-2019.pdf`,
   `kentmere100-2022.pdf`, `kentmere200.pdf`, plus `acros2-135.pdf`, `foma-guide.pdf`, `rpx400-2025.pdf`, `rpx100-maco.pdf`, `rpx25-maco.pdf`, `adox-chs2.pdf` (Fujifilm, Foma, Rollei and ADOX tables are transcribed in `build_times.py`),
  `kentmere200.pdf`, `kentmere400-2022.pdf`, `ilfosol3-2024.pdf`
   (the Kentmere 200 and Ilfosol 3 sheets only download from a browser).
2. `python3 -m pip install pymupdf`
3. `python3 scripts/bw-times/ilford_grid.py sheets/Film-processing-chart-.pdf ilford.json`
4. `python3 scripts/bw-times/build_times.py sheets ilford.json src/data/bw/times.ts`

Rules the build applies:
- If two sources give a time for the same film/developer/dilution/EI, the higher-priority one wins:
  the film's own datasheet, then the newest developer datasheet, then the 2015 Ilford chart.
  The build prints every conflict.
- On the Ilford chart, cells printed in red ("from the Massive Dev Chart, not verified by us") are dropped.
- The Kodak small-tank times at 68°F were read from F-4017, F-4016 and F-4043. They are listed in `build_times.py`.
