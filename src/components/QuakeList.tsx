import "@esri/calcite-components/components/calcite-block";
import "@esri/calcite-components/components/calcite-list";
import "@esri/calcite-components/components/calcite-list-item";

import type { Quake } from "../layers/quakeLayer";

const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

function timeAgo(ms: number): string {
  const minutes = Math.round((ms - Date.now()) / 60000);
  if (Math.abs(minutes) < 60) return rtf.format(minutes, "minute");
  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 48) return rtf.format(hours, "hour");
  return rtf.format(Math.round(hours / 24), "day");
}

interface QuakeListProps {
  quakes: Quake[];
  onSelect: (quake: Quake) => void;
}

export function QuakeList({ quakes, onSelect }: QuakeListProps): React.JSX.Element {
  return (
    <calcite-block heading="Largest quakes" expandable expanded>
      <calcite-list label="Largest earthquakes">
        {quakes.map((quake) => (
          <calcite-list-item
            key={quake.id}
            label={`M${quake.mag.toFixed(1)} · ${quake.place}`}
            description={timeAgo(quake.time)}
            onClick={() => onSelect(quake)}
          ></calcite-list-item>
        ))}
      </calcite-list>
    </calcite-block>
  );
}