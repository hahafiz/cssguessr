import type { RGBColor } from "@cssguessr/shared-types";

export function rgbToHex(color: RGBColor): string {
  const [red, green, blue] = color;
  const hexR: string = red.toString(16).padStart(2, "0").toUpperCase();
  const hexG: string = green.toString(16).padStart(2, "0").toUpperCase();
  const hexB: string = blue.toString(16).padStart(2, "0").toUpperCase();

  return "#" + hexR + hexG + hexB;
}

export function rgbStringToHex(rgb: string): string {
  const match = rgb.match(/\d+/g);

  if (!match || match.length < 3) {
    throw new Error(`Invalid RGB string format: "${rgb}"`);
  }

  const hex = match
    .slice(0, 3)
    .map((value) => {
      const range = Math.max(0, Math.min(255, Number(value)));
      return range.toString(16).padStart(2, "0");
    })
    .join("");

  return `#${hex.toUpperCase()}`;
}

export function formatGuess(color: RGBColor): string {
  const [red, green, blue] = color;
  return `${rgbToHex(color).toUpperCase()} // RGB(${red}, ${green}, ${blue})`;
}

function channelToLinear(channel: number): number {
  const c = channel / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

export function getRelativeLuminance([red, green, blue]: RGBColor): number {
  return (
    0.2126 * channelToLinear(red) +
    0.7152 * channelToLinear(green) +
    0.0722 * channelToLinear(blue)
  );
}
