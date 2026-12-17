import { ImageResponse } from "next/og";
import { paper, raceRed } from "./brand";

// Reverse the masthead stripes onto a solid tile so they survive at 16px.
export function raceIcon(size: number) {
  return new ImageResponse(
    <svg width={size} height={size} viewBox="0 0 32 32">
      <rect width="32" height="32" rx={size === 32 ? 4 : 0} fill={raceRed} />
      <path
        fill={paper}
        d="M2 24 9 8h5L7 24Zm8 0 7-16h5l-7 16Zm8 0 7-16h5l-7 16Z"
      />
    </svg>,
    { width: size, height: size },
  );
}
