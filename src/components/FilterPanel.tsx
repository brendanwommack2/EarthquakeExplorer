import "@esri/calcite-components/components/calcite-panel";
import "@esri/calcite-components/components/calcite-label";
import "@esri/calcite-components/components/calcite-slider";
import "@esri/calcite-components/components/calcite-segmented-control";
import "@esri/calcite-components/components/calcite-segmented-control-item";
import "@esri/calcite-components/components/calcite-notice";
import "@arcgis/map-components/components/arcgis-legend";
import "@esri/calcite-components/components/calcite-block";

import { MIN_MAG, MAX_MAG } from "../layers/quakeLayer";

import { QuakeList } from "./QuakeList";
import type { Quake } from "../layers/quakeLayer";

const TIME_OPTIONS = [
  { label: "1 hr", hours: 1 },
  { label: "24 hr", hours: 24 },
  { label: "7 days", hours: 168 },
];

interface FilterPanelProps {
  minMag: number;
  hours: number;
  quakeCount: number | null;
  quakes: Quake[];
  onMinMagChange: (value: number) => void;
  onHoursChange: (value: number) => void;
  onSelectQuake: (quake: Quake) => void;
}

export function FilterPanel({
  minMag,
  hours,
  quakeCount,
  quakes,
  onMinMagChange,
  onHoursChange,
  onSelectQuake
}: FilterPanelProps): React.JSX.Element {
  return (
    <calcite-panel heading="Filters">
      <div style={{ padding: "var(--calcite-spacing-md)" }}>
        <calcite-label>
          Minimum magnitude: {minMag.toFixed(1)}
          <calcite-slider
            min={MIN_MAG}
            max={MAX_MAG}
            step={0.1}
            value={minMag}
            oncalciteSliderChange={(event: CustomEvent) => {
              const value = (event.target as HTMLCalciteSliderElement).value;
              if (typeof value === "number") onMinMagChange(value);
            }}
          ></calcite-slider>
        </calcite-label>
        <calcite-label>
          Time range
          <calcite-segmented-control
            width="full"
            oncalciteSegmentedControlChange={(event: CustomEvent) => {
              const value = (event.target as HTMLCalciteSegmentedControlElement).value;
              onHoursChange(Number(value));
            }}
          >
            {TIME_OPTIONS.map((option) => (
              <calcite-segmented-control-item
                key={option.hours}
                value={String(option.hours)}
                checked={hours === option.hours}
              >
                {option.label}
              </calcite-segmented-control-item>
            ))}
          </calcite-segmented-control>
        </calcite-label>
        <calcite-notice open icon="information" scale="s">
          <div slot="message">
            {quakeCount === null ? "Loading…" : `Showing ${quakeCount} quakes`}
          </div>
        </calcite-notice>
      </div>
      <QuakeList quakes={quakes} total={quakeCount} onSelect={onSelectQuake} />
      <calcite-block heading="Legend" expandable expanded>
        <arcgis-legend 
          reference-element="quake-map"
          style={{ display: "block", width: "100%", boxSizing: "border-box" }}
        ></arcgis-legend>
      </calcite-block>
    </calcite-panel>
  );
}