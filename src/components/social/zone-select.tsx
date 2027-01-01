"use client";

import { memo } from "react";

import { NativeSelect } from "@/components/ui/native-select";
import { cityOf, listZones, usualZones, writeOffset } from "@/lib/time/zones";

/** Every place in the world, with the usual ones on top. */
export function ZoneSelect({ label, value, own, at, first, onChange, className }: { label: string; value: string; own: string; /** A moment, since places move their clocks. */ at: number; /** A first line that is no place. */ first?: string; onChange: (zone: string) => void; className?: string }) {
  return (
    <NativeSelect aria-label={label} value={value} onChange={(event) => event.target.value && onChange(event.target.value)} className={className}>
      {first && <option value="">{first}</option>}
      <Zones own={own} hour={Math.floor(at / 3_600_000)} />
    </NativeSelect>
  );
}

/** More than four hundred lines, so they are only drawn again when they change. */
const Zones = memo(function Zones({ own, hour }: { own: string; hour: number }) {
  const at = hour * 3_600_000;
  return (
    <>
      <option value={own}>
        {cityOf(own)}, your time ({writeOffset(at, own)})
      </option>
      <optgroup label="Often used">
        {usualZones
          .filter(({ zone }) => zone !== own)
          .map(({ zone, name }) => (
            <option key={zone} value={zone}>
              {name} ({writeOffset(at, zone)})
            </option>
          ))}
      </optgroup>
      {listZones().map(({ region, zones }) => (
        <optgroup key={region} label={region}>
          {zones
            // The browser would take the first of two lines with the same value.
            .filter(({ zone }) => zone !== own && !usualZones.some((usual) => usual.zone === zone))
            .map(({ zone, name }) => (
              <option key={zone} value={zone}>
                {name}
              </option>
            ))}
        </optgroup>
      ))}
    </>
  );
});
