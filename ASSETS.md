# Asset provenance

- `editorial-visuals.js`: thirteen original conceptual SVG scenes for the selected 31-story edition: Kyiv emergency response, a BLS-bound payroll chart, Papua evacuation, an Arizona chip campus/wafer, an Indian rate-rise illustration, a Brazilian court review, Sydney heat, Nigerian fibre installation, a Tunisian shipwreck/rescue, flooded Gaza tents, an experimental vaccine, a Hormuz pilot rescue and Ethiopia's constitutional change. Pictures are conceptual, not incident reconstructions or portraits. The bar chart uses one zero baseline and a common jobs-to-height scale. Reference artwork is never used.
- `visuals.js`: preserved original scene library from the earlier edition. The current editorial scene module supplies the thirteen selected scenes; the old library remains as a fallback.
- `assets/world-land.json`: Natural Earth 1:110m land data, distributed by world-atlas 2.0.2. Source: https://cdn.jsdelivr.net/npm/world-atlas@2/land-110m.json. Geographic data: public domain. Packaging: ISC, https://github.com/topojson/world-atlas/blob/master/LICENSE.
- `fonts/PlayfairDisplay-Bold.ttf`: Playfair Display, SIL Open Font License 1.1.
- `fonts/Oswald-Bold.ttf`: Oswald, SIL Open Font License 1.1.
- `fonts/Inter-Regular.ttf`: Inter, SIL Open Font License 1.1.

The font binaries were already installed in the shared local font library. Their license texts are shipped alongside them. Unused font binaries are not needed for this edition.

The submission program uses the committed PNG only. Build-time packages are not runtime dependencies.
