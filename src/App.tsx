import { useEffect, useState } from "react";

// Individual imports for each Map, Chart and Calcite component
import "@arcgis/map-components/components/arcgis-expand";
import "@arcgis/map-components/components/arcgis-legend";
import "@arcgis/map-components/components/arcgis-map";
import "@arcgis/map-components/components/arcgis-search";
import "@arcgis/map-components/components/arcgis-zoom";

import "@esri/calcite-components/components/calcite-shell-panel";
import "@esri/calcite-components/components/calcite-shell";
import "@esri/calcite-components/components/calcite-navigation";
import "@esri/calcite-components/components/calcite-navigation-logo";

import * as reactiveUtils from "@arcgis/core/core/reactiveUtils.js";

// Imports for the earthquake layer
import {
  createQuakeLayer,
  applyQuakeFilter,
  fetchTopQuakes,
  MIN_MAG,
  DEFAULT_HOURS,
  type Quake,
} from "./layers/quakeLayer";

// Import for the filter panel component
import { FilterPanel } from "./components/FilterPanel";

// Main function of the app
export function App(): React.JSX.Element {
  const [navHeading, setNavHeading] = useState("");
  const [navDescription, setNavDescription] = useState("");
  const [quakeLayer] = useState(createQuakeLayer);
  const [minMag, setMinMag] = useState(MIN_MAG);
  const [hours, setHours] = useState(DEFAULT_HOURS);
  const [quakeCount, setQuakeCount] = useState<number | null>(null);
  const [quakes, setQuakes] = useState<Quake[]>([]);

  useEffect(() => {
    applyQuakeFilter(quakeLayer, minMag, hours);

    let cancelled = false;
    Promise.all([quakeLayer.queryFeatureCount(), fetchTopQuakes(quakeLayer)])
      .then(([count, top]) => {
        if (cancelled) return;
        setQuakeCount(count);
        setQuakes(top);
      })
      .catch(console.error);

    return () => {
      cancelled = true;
    };
  }, [quakeLayer, minMag, hours]);

  // temporary test use
  useEffect(() => {
  console.log(quakes.slice(0, 3));
}, [quakes]);

  const handleViewReady = (event: CustomEvent): void => {
    const viewElement = event.target as HTMLArcgisMapElement;

    viewElement.constraints.minZoom = 1;
    viewElement.constraints.rotationEnabled = false;

    // Set Navigation Heading and Description
    setNavHeading("Earthquake Explorer");
    setNavDescription("USGS M2.5+ earthquakes");

    // Add the new earthquake layer to the map
    viewElement.map?.add(quakeLayer);

    const MAX_Y = 15000000; // about 80° latitude; tune by eye

    reactiveUtils.watch(
      () => viewElement.center?.y,
      (y) => {
        if (y === undefined || Math.abs(y) <= MAX_Y) return;
        const center = viewElement.center.clone();
        center.y = Math.sign(y) * MAX_Y;
        viewElement.center = center;
      },
    );
  };

  return (
    // The Shell component is used as a layout for this template
    <calcite-shell 
    //content-behind
    className="calcite-mode-dark">
      <calcite-navigation slot="header">
        {/* Heading and description dynamically populated */}
        <calcite-navigation-logo
          heading={navHeading}
          description={navDescription}
          heading-level="1"
          slot="logo"
          style={{ paddingBottom: "var(--calcite-spacing-md)" }}
        ></calcite-navigation-logo>
      </calcite-navigation>
      <calcite-shell-panel slot="panel-start">
        <FilterPanel
          minMag={minMag}
          hours={hours}
          quakeCount = {quakeCount}
          onMinMagChange={setMinMag}
          onHoursChange={setHours}
        />
      </calcite-shell-panel>
      <arcgis-map
        id = "quake-map"
        basemap = "dark-gray-vector"
        center="200, 40"
        zoom = {2}
        popup-component-enabled 
        onarcgisViewReadyChange={handleViewReady}
      >
        <arcgis-zoom slot="top-left" />
        <arcgis-search slot="top-right" />
      </arcgis-map>
    </calcite-shell>
  );
}
