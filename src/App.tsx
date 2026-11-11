import { useState } from "react";

// Optional: If you're loading secure web maps
// import { configureOAuth } from "./auth/configureOAuth";
// configureOAuth({
//   // Default portalUrl is ArcGIS Online
//   // Only set if using other portals
//   portalUrl: "YOUR_PORTAL_URL",
//   appId: "YOUR_APP_ID",
// });

// Individual imports for each Map, Chart and Calcite component
import "@arcgis/map-components/components/arcgis-expand";
import "@arcgis/map-components/components/arcgis-legend";
import "@arcgis/map-components/components/arcgis-map";
import "@arcgis/map-components/components/arcgis-search";
import "@arcgis/map-components/components/arcgis-zoom";
import "@esri/calcite-components/components/calcite-shell";
import "@esri/calcite-components/components/calcite-navigation";
import "@esri/calcite-components/components/calcite-navigation-logo";

// Import modules and types from the SDK's core API
import GeoJSONLayer from "@arcgis/core/layers/GeoJSONLayer.js";
import SimpleRenderer from "@arcgis/core/renderers/SimpleRenderer.js";
import SimpleMarkerSymbol from "@arcgis/core/symbols/SimpleMarkerSymbol.js";
import PopupTemplate from "@arcgis/core/PopupTemplate.js";

const USGS_URL = 
  "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_week.geojson";

function createQuakeLayer(): GeoJSONLayer {
  return new GeoJSONLayer({
    url: USGS_URL,
    title: "Earthquakes",
    renderer: new SimpleRenderer({
      symbol: new SimpleMarkerSymbol({
        style: "circle",
        color: [255, 140, 0, 0.6], // orange, 60% opaque
        outline: { color: [255, 255, 255, 0.6], width: 0.5 },
      }),
      visualVariables: [
        {
          type: "size",
          field: "mag",
          stops: [
            { value: 2.5, size: 4 },
            { value: 5, size: 14 },
            { value: 7, size: 40 },
          ],
        },
        {
          type: "color",
          valueExpression: "Geometry($feature).z",
          valueExpressionTitle: "Depth (km)", // legend heading
          stops: [
            { value: 0, color: "#f0f921" },   // shallow
            { value: 70, color: "#cc4778" },  // intermediate
            { value: 300, color: "#7e03a8" }, // deep
          ]
        },
      ],
    }),
    popupTemplate: new PopupTemplate({
      title: "M {mag} - {place}", 
      content: [
        {
          type: "fields",
          fieldInfos: [
            { fieldName: "expression/when", label: "Time" },
            { fieldName: "expression/depth", label: "Depth" },
          ],
        },
      ], 
      expressionInfos: [
        {
          name: "when",
          title: "Time",
          expression: "Text(Date($feature.time), 'MMM D, Y h:mm A')",
        },
        {
          name: "depth",
          title: "Depth",
          expression: "Round(Geometry($feature).z, 1) + ' km'",
        },
      ],
    }),
  });
}

export function App(): React.JSX.Element {
  const [navHeading, setNavHeading] = useState("");
  const [navDescription, setNavDescription] = useState("");

  const handleViewReady = (event: CustomEvent): void => {
    const viewElement = event.target as HTMLArcgisMapElement;

    // Set Navigation Heading and Description
    setNavHeading("Earthquake Explorer");
    setNavDescription("USGS M2.5+ earthquakes, past 7 days");

    // Add the new earthquake layer to the map
    viewElement.map?.add(createQuakeLayer())
  };

  return (
    // The Shell component is used as a layout for this template
    <calcite-shell content-behind>
      <calcite-navigation slot="header">
        {/* Heading and description dynamically populated */}
        <calcite-navigation-logo
          heading={navHeading}
          description={navDescription}
          heading-level="1"
          slot="logo"
        ></calcite-navigation-logo>
      </calcite-navigation>
      {/* The Map component fits to the size of the parent element  */}
      {/* Note: popup-component-enabled enables the Popup component (beta). See https://developers.arcgis.com/javascript/latest/references/map-components/components/arcgis-map/#popupComponentEnabled for details. */}
      <arcgis-map
        basemap = "dark-gray-vector"
        center = "-100, 35"
        zoom = {3}
        popup-component-enabled 
        onarcgisViewReadyChange={handleViewReady}
      >
        <arcgis-zoom slot="top-left" />
        <arcgis-search slot="top-right" />
        <arcgis-expand slot="bottom-left">
          <arcgis-legend></arcgis-legend>
        </arcgis-expand>
      </arcgis-map>
    </calcite-shell>
  );
}
