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

// Imports for the earthquake layer
import {
  createQuakeLayer,
  applyQuakeFilter,
  MIN_MAG,
  DEFAULT_HOURS,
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

  useEffect(() => {
    applyQuakeFilter(quakeLayer, minMag, hours);

    let cancelled = false;
    quakeLayer
      .queryFeatureCount()
      .then((count) => {
        if (!cancelled) setQuakeCount(count);
      })
      .catch(console.error);

    return () => {
      cancelled = true;
    };
  }, [quakeLayer, minMag, hours]);

  const handleViewReady = (event: CustomEvent): void => {
    const viewElement = event.target as HTMLArcgisMapElement;

    viewElement.constraints = {
      minZoom: 2,
      rotationEnabled: false,
      geometry: {
        type: "extent",
        xmin: -40000000, // wide on purpose, so horizontal wrapping still works
        xmax: 40000000,
        ymin: -10000000,
        ymax: 10000000,
        spatialReference: { wkid: 102100 },
      },
    };

    // Set Navigation Heading and Description
    setNavHeading("Earthquake Explorer");
    setNavDescription("USGS M2.5+ earthquakes");

    // Add the new earthquake layer to the map
    viewElement.map?.add(quakeLayer);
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
