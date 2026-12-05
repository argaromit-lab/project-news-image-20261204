# Asset provenance

Current typography uses only locally bundled Roboto500/600 and Barlow Condensed500/600; legacy fonts below remain available for historical artwork and previous iterations.

- `fonts/Roboto-Medium.ttf` and `fonts/Roboto-SemiBold.ttf`: Roboto weights500/600, SIL Open Font License1.1. Retrieved from Google Fonts CSS for `family=Roboto:wght@500;600`; binaries: https://fonts.gstatic.com/s/roboto/v51/KFOMCnqEu92Fr1ME7kSn66aGLdTylUAMQXC89YmC2DPNWub2bWmT.ttf and https://fonts.gstatic.com/s/roboto/v51/KFOMCnqEu92Fr1ME7kSn66aGLdTylUAMQXC89YmC2DPNWuYaammT.ttf. License: `fonts/Roboto-OFL.txt`, https://github.com/google/fonts/blob/main/ofl/roboto/OFL.txt.
- `fonts/BarlowCondensed-Medium.ttf` and `fonts/BarlowCondensed-SemiBold.ttf`: Barlow Condensed weights500/600, SIL Open Font License1.1. Google Fonts binaries: https://fonts.gstatic.com/s/barlowcondensed/v13/HTxwL3I-JCGChYJ8VI-L6OO_au7B4-Lw_3E.ttf and https://fonts.gstatic.com/s/barlowcondensed/v13/HTxwL3I-JCGChYJ8VI-L6OO_au7B4873_3E.ttf. License: `fonts/BarlowCondensed-OFL.txt`, https://github.com/google/fonts/blob/main/ofl/barlowcondensed/OFL.txt.

- `editorial-visuals.js`: thirteen original conceptual SVG scenes remain authored in the library. The readability edition prints six: Kyiv emergency response, a BLS-bound payroll chart, Papua evacuation, a Tunisian shipwreck/rescue, Sydney heat and Nigerian fibre installation. The current color pass strengthens flat light/dark blocks while preserving all silhouettes, content and chart data. The seven other reports remain in the sourced news index. Pictures are conceptual, not incident reconstructions or portraits. The bar chart uses one zero baseline and a common jobs-to-height scale, with larger OCT/NOV labels. Reference artwork is never used.
- `visuals.js`: preserved original scene library from the earlier edition; retained as a fallback for the editorial scene module.
- `assets/world-land.json`: Natural Earth 1:110m land data, distributed by world-atlas 2.0.2. Source: https://cdn.jsdelivr.net/npm/world-atlas@2/land-110m.json. Geographic data: public domain. Packaging: ISC, https://github.com/topojson/world-atlas/blob/master/LICENSE.
- `fonts/PlayfairDisplay-Bold.ttf`: Playfair Display, SIL Open Font License 1.1.
- `fonts/InstrumentSerif-Regular.ttf`: Instrument Serif Regular, SIL Open Font License 1.1. Downloaded from Google Fonts: https://fonts.gstatic.com/s/instrumentserif/v5/jizBRFtNs2ka5fXjeivQ4LroWlx-2zI.ttf. License: https://github.com/google/fonts/blob/main/ofl/instrumentserif/OFL.txt. Used for the lower index at 22px; distributed locally with `fonts/InstrumentSerif-OFL.txt`.
- `fonts/Oswald-Bold.ttf`: Oswald, SIL Open Font License 1.1.
- `fonts/Inter-Regular.ttf`: Inter, SIL Open Font License 1.1.

Playfair, Oswald and Inter were already installed in the shared local font library. Instrument Serif, Roboto and Barlow Condensed were retrieved from their Google Fonts distributions. All license texts are shipped alongside the used binaries. Font experiments remain outside the deliverable under `.makefun-kit/index-serif/` and `.makefun-kit/microtype/`.

The submission program uses the committed PNG only. Build-time packages are not runtime dependencies.
