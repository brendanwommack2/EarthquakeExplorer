# Earthquake Explorer
 
An interactive web map of recent earthquakes, built with the ArcGIS Maps SDK for JavaScript, React, and TypeScript. It loads the live USGS earthquake feed, styles each quake by magnitude and depth, and lets you filter by minimum magnitude and time range.
 
[![CI](https://github.com/brendanwommack2/EarthquakeExplorer/actions/workflows/ci.yml/badge.svg)](https://github.com/brendanwommack2/EarthquakeExplorer/actions/workflows/ci.yml)
 
**Live demo:** https://brendanwommack2.github.io/EarthquakeExplorer/
  
## Features
 
- **Live data:** loads the USGS M2.5+ weekly GeoJSON feed directly in the browser, with no backend.
- **Cartographic styling:**
  - Point size scales with magnitude.
  - Point color scales with depth (yellow for shallow, magenta for intermediate, purple for deep) on a dark basemap.
  - Semi-transparent fills so dense fault-line clusters stay readable.
- **Popups:** click a quake to see magnitude, location, local time, and depth.
- **Filters:** a minimum-magnitude slider and a time-range selector (1 hour, 24 hours, 7 days) that update the map immediately.
- **Result count:** a "Showing N quakes" readout that reflects the active filters.
- **Legend:** a collapsible legend in the side panel, generated from the layer's renderer so it always matches the map.
- **Pacific-centered view:** the map opens centered on the Pacific, where most seismic activity is, with limits on how far out you can zoom and how far you can pan north or south.
## Tech stack
 
| Area | Tools |
| --- | --- |
| Build and dev server | Vite 8 |
| UI | React 19, TypeScript 6 |
| Map | `@arcgis/core` 5.x, `@arcgis/map-components` (`<arcgis-map>` and related web components) |
| UI kit | Calcite Design System (`@esri/calcite-components` 5.x) |
| Data | USGS Earthquake Hazards Program GeoJSON feed |
| CI/CD | GitHub Actions, GitHub Pages |
 
## Getting started
 
Requires Node.js 22 or newer.
 
```bash
git clone https://github.com/brendanwommack2/EarthquakeExplorer.git
cd EarthquakeExplorer
npm install
npm run dev
```
 
| Script | What it does |
| --- | --- |
| `npm run dev` | Starts the Vite dev server with hot reload |
| `npm run build` | Type-checks with `tsc`, then creates a production build in `dist/` |
| `npm run preview` | Serves the production build locally |
 
Run `npm run build && npm run preview` before pushing. The dev server does not type-check or minify, so some problems only appear in the production build (see Developer experience notes).
 
## Project structure
 
```
src/
  main.tsx                  Entry point: mounts <App /> and loads global CSS
  App.tsx                   Top-level state, layout, and map wiring
  index.css                 Global styles
  components/
    FilterPanel.tsx         Typed, presentational filter UI (slider, time range, count)
  layers/
    quakeLayer.ts           Layer factory, renderer, popup template, filter logic
  auth/                     Optional OAuth setup from the template (unused)
.github/workflows/
  ci.yml                    Type-check and build on every push and pull request
  deploy.yml                Build and deploy to GitHub Pages on push to main
```
 
## How it works
 
### Data flow
 
State lives in `App`, and the map follows it:
 
1. `App` holds `minMag` and `hours` in React state.
2. `FilterPanel` receives them as props and reports changes through callbacks (`onMinMagChange`, `onHoursChange`). The controls own no state, so they are controlled components.
3. A `useEffect` in `App` calls `applyQuakeFilter`, which builds a single `definitionExpression` (for example `mag >= 4 AND time > 1731340800000`) and sets it on the layer.
4. The same effect calls `queryFeatureCount()` and stores the result in state for the readout. A `cancelled` flag in the effect cleanup prevents an older, slower query from overwriting a newer one.
Both filters feed one expression because a layer has only one `definitionExpression`.
 
### The layer
 
`createQuakeLayer()` builds a `GeoJSONLayer` once (via the lazy `useState(createQuakeLayer)` initializer, so re-renders do not recreate it). It is added to the map in the `arcgisViewReadyChange` handler.
 
- **Size:** a `size` visual variable on the `mag` field, with stops at 2.5, 5, and 7. The growth is steeper at the high end because magnitude is a logarithmic scale.
- **Color:** a `color` visual variable driven by the Arcade expression `Geometry($feature).z`. USGS depth is stored in the geometry's z value rather than an attribute, so it cannot be referenced by field name.
- **Popup:** a `PopupTemplate` with Arcade expressions to format the epoch-millisecond `time` field and to round depth.
## Deployment
 
The site is built and deployed by GitHub Actions on every push to `main`.
 
- `ci.yml` runs `npm ci` and `npm run build` (which includes `tsc`) on every push and pull request.
- `deploy.yml` builds the app and publishes `dist/` to GitHub Pages.
- `vite.config.ts` sets `base: "/EarthquakeExplorer/"` because Pages serves the site from a subpath.
- In the repository settings, Pages uses **GitHub Actions** as its source. GitHub Pages on the free plan requires a public repository.
## Developer experience notes
 
Things that surprised me while building this, and how I resolved them.
 
- **Web component events in React 19:** React takes everything after `on` as the literal event name, and event names are case-sensitive. The correct prop is `oncalciteSliderChange` (lowercase `c`), not `onCalciteSliderChange`. The same applies to `onarcgisViewReadyChange`.
- **`class` versus `className`:** the typings for Calcite elements in React declare `className`. `class` worked in dev but failed `tsc`, which only the build step (and CI) caught.
- **Vite does not type-check in dev:** type errors can sit unnoticed until `npm run build`. Running the build in CI closes that gap.
- **Silent unknown options:** a misspelled SDK constructor option (`PopupTemplate:` instead of `popupTemplate:`) produced no error. The option was simply ignored.
- **Depth lives in geometry:** the USGS feed encodes depth as the third coordinate, so the renderer needs an Arcade expression instead of a field. In a future 3D view, z must be negated and converted from kilometers to meters, since SceneView treats positive z as above the surface.
- **Production-only styling bug:** the app looked correct in `npm run dev` but the Calcite panel was unstyled in the production build. I confirmed that the components were registered, themed, and had stylesheets attached, then compared `npm run preview` against dev. Disabling CSS minification (`build.cssMinify: false` in `vite.config.ts`) fixed it, which points to Vite 8's default CSS minifier mangling some of the component CSS. The CSS is a small share of the bundle, so the cost is negligible.
- **Bundle size:** the main chunk is about 2 MB (about 490 kB gzipped), which comes from the ArcGIS SDK. The chunk-size warning is expected.
## Known limitations
 
- The time cutoff is computed when a filter changes, so a page left open on "1 hr" does not roll the window forward on its own. The layer's `refreshInterval` or a timed effect could address this.
- The feed covers the past 7 days of M2.5+ quakes, so the time-range options stop at 7 days.
- Timestamps in popups use the viewer's local time zone.
## Roadmap
 
- [ ] Results list of the largest quakes with click-to-zoom (map-to-React data flow)
- [ ] Compare `definitionExpression` filtering with client-side `FeatureFilter`
- [ ] 3D `SceneView` toggle, with quakes placed at their actual depth below the surface
- [ ] Add ESLint to CI
## Data and attribution
 
Earthquake data from the [USGS Earthquake Hazards Program](https://earthquake.usgs.gov/earthquakes/feed/). Basemap and map components by [Esri](https://www.esri.com/).
 
Built from Esri's [`js-maps-sdk-react`](https://github.com/Esri/jsapi-resources) Vite template.
 