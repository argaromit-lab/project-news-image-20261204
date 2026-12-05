# Asset provenance

- `editorial-visuals.js`: thirteen original conceptual SVG scenes remain authored in the library. The readability edition prints six: Kyiv emergency response, a BLS-bound payroll chart, Papua evacuation, a Tunisian shipwreck/rescue, Sydney heat and Nigerian fibre installation. The seven other reports remain in the sourced news index. Pictures are conceptual, not incident reconstructions or portraits. The bar chart uses one zero baseline and a common jobs-to-height scale, with larger OCT/NOV labels. Reference artwork is never used.
- `visuals.js`: preserved original scene library from the earlier edition; retained as a fallback for the editorial scene module.
- `assets/world-land.json`: Natural Earth 1:110m land data, distributed by world-atlas 2.0.2. Source: https://cdn.jsdelivr.net/npm/world-atlas@2/land-110m.json. Geographic data: public domain. Packaging: ISC, https://github.com/topojson/world-atlas/blob/master/LICENSE.
- `fonts/PlayfairDisplay-Bold.ttf`: Playfair Display, SIL Open Font License 1.1.
- `fonts/InstrumentSerif-Regular.ttf`: Instrument Serif Regular, SIL Open Font License 1.1. Downloaded from Google Fonts: https://fonts.gstatic.com/s/instrumentserif/v5/jizBRFtNs2ka5fXjeivQ4LroWlx-2zI.ttf. License: https://github.com/google/fonts/blob/main/ofl/instrumentserif/OFL.txt. Used for the lower index at 22px; distributed locally with `fonts/InstrumentSerif-OFL.txt`.
- `fonts/Oswald-Bold.ttf`: Oswald, SIL Open Font License 1.1.
- `fonts/Inter-Regular.ttf`: Inter, SIL Open Font License 1.1.

Playfair, Oswald and Inter were already installed in the shared local font library. Instrument Serif was retrieved from its Google Fonts distribution. All license texts are shipped alongside the used binaries. Font experiments remain outside the deliverable under `.makefun-kit/index-serif/`.

The submission program uses the committed PNG only. Build-time packages are not runtime dependencies.
