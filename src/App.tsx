import { useEffect, useState } from "react";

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
import "@esri/calcite-components/components/calcite-shell-panel";
import "@esri/calcite-components/components/calcite-panel";
import "@esri/calcite-components/components/calcite-label";
import "@esri/calcite-components/components/calcite-slider";
import "@esri/calcite-components/components/calcite-segmented-control";
import "@esri/calcite-components/components/calcite-segmented-control-item";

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
  const [quakeLayer] = useState(createQuakeLayer);
  const [minMag, setMinMag] = useState(2.5);
  const [hours, setHours] = useState(168); // 168 hours = 7 days

  useEffect(() => {
    const cutoffMs = Date.now() - hours * 60 * 60 * 1000;
    quakeLayer.definitionExpression = `mag >= ${minMag} AND time > ${cutoffMs}`;
  }, [quakeLayer, minMag, hours]);

  const handleViewReady = (event: CustomEvent): void => {
    const viewElement = event.target as HTMLArcgisMapElement;

    // Set Navigation Heading and Description
    setNavHeading("Earthquake Explorer");
    setNavDescription("USGS M2.5+ earthquakes");

    // Add the new earthquake layer to the map
    viewElement.map?.add(quakeLayer);
  };

  return (
    // The Shell component is used as a layout for this template
    <calcite-shell 
    content-behind
    class="calcite-mode-dark">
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
        <calcite-panel heading="Filters">
          <div style={{ padding: "var(--calcite-spacing-md)" }}>
            <calcite-label>
              Minimum magnitude: {minMag.toFixed(1)}
              <calcite-slider
                min={2.5}
                max={7}
                step={0.1}
                value={minMag}
                oncalciteSliderChange={(event: CustomEvent) => {
                  const value = (event.target as HTMLCalciteSliderElement).value;
                  if (typeof value === "number") setMinMag(value);
                }}
              ></calcite-slider>
            </calcite-label>
            <calcite-label>
              Time range
              <calcite-segmented-control
                width="full"
                oncalciteSegmentedControlChange={(event: CustomEvent) => {
                  const value = (event.target as HTMLCalciteSegmentedControlElement).value;
                  setHours(Number(value));
                }}
              >
                <calcite-segmented-control-item value="1" checked={hours === 1}>
                  1 hr
                </calcite-segmented-control-item>
                <calcite-segmented-control-item value="24" checked={hours === 24}>
                  24 hr
                </calcite-segmented-control-item>
                <calcite-segmented-control-item value="168" checked={hours === 168}>
                  7 days
                </calcite-segmented-control-item>
              </calcite-segmented-control>
            </calcite-label>
          </div>
        </calcite-panel>
      </calcite-shell-panel>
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
