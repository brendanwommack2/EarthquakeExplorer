import GeoJSONLayer from "@arcgis/core/layers/GeoJSONLayer.js";
import SimpleRenderer from "@arcgis/core/renderers/SimpleRenderer.js";
import SimpleMarkerSymbol from "@arcgis/core/symbols/SimpleMarkerSymbol.js";
import PopupTemplate from "@arcgis/core/PopupTemplate.js";

import type Point from "@arcgis/core/geometry/Point.js";

export const MIN_MAG = 2.5;
export const MAX_MAG = 7;
export const DEFAULT_HOURS = 168; // 7 days


const USGS_URL = "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_week.geojson";


export function createQuakeLayer(): GeoJSONLayer {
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
          legendOptions: { title: "Magnitude" },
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
            { value: 0, color: "#f0f921", label: "0 (shallow)" },
            { value: 70, color: "#cc4778" },
            { value: 300, color: "#7e03a8", label: "300+ (deep)" },
          ],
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

export function applyQuakeFilter(
  layer: GeoJSONLayer,
  minMag: number,
  hours: number
): string {
  const cutoffMs = Date.now() - hours * 60 * 60 * 1000;
  const where = `mag >= ${minMag} AND time > ${cutoffMs}`;
  layer.definitionExpression = where;
  return where;
}

export interface Quake {
  id: number | string;
  mag: number;
  place: string;
  time: number; // epoch milliseconds, same as the feed
  longitude: number;
  latitude: number;
}


export async function fetchTopQuakes(
  layer: GeoJSONLayer,
  where: string,
  limit = 20
): Promise<Quake[]> {
  const result = await layer.queryFeatures({
    where,
    outFields: ["mag", "place", "time"],
    orderByFields: ["mag DESC"],
    num: limit,
    returnGeometry: true,
  });

  return result.features.map((feature, index) => {
    const point = feature.geometry as Point;
    return {
      id: feature.getObjectId() ?? index,
      mag: feature.attributes.mag,
      place: feature.attributes.place,
      time: feature.attributes.time,
      longitude: point.longitude ?? 0,
      latitude: point.latitude ?? 0,
    };
  });
}