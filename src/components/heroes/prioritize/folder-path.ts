// Builds the outline of a "folder" (body + tab) as ONE continuous SVG path, so the tab flows into the
// body through a smooth S-curve instead of looking like two stacked boxes. Coordinates are in px and
// match the element's box, so the same string feeds both the SVG strokes and CSS `clip-path: path()`.

export interface FolderShape {
  width: number;
  height: number;
  radius: number;
  // Horizontal length of the flat top of the tab (measured from the tab-side edge). 0 = plain card.
  tabWidth: number;
  tabHeight: number;
  // Physical side of the tab.
  tabSide: "left" | "right";
}

// Horizontal span of the curve that joins the tab to the body.
const TAB_SLOPE = 30;
// Bezier handle as a share of the slope: 0.5 gives horizontal tangents at both ends (no kink).
const SLOPE_HANDLE = 0.5;

export function folderPath({ width: w, height: h, radius: r, tabWidth, tabHeight: t, tabSide }: FolderShape) {
  const mirror = tabSide === "right";
  const x = (value: number) => round(mirror ? w - value : value);
  const y = round;
  // Mirroring reverses the drawing direction, so the arcs turn the other way.
  const sweep = mirror ? 0 : 1;
  const arc = (toX: number, toY: number) => `A ${r} ${r} 0 0 ${sweep} ${x(toX)} ${y(toY)}`;

  if (tabWidth <= 0 || t <= 0) {
    return [
      `M ${x(0)} ${y(r)}`,
      arc(r, 0),
      `L ${x(w - r)} ${y(0)}`,
      arc(w, r),
      `L ${x(w)} ${y(h - r)}`,
      arc(w - r, h),
      `L ${x(r)} ${y(h)}`,
      arc(0, h - r),
      "Z",
    ].join(" ");
  }

  const slopeStart = tabWidth;
  const slopeEnd = tabWidth + TAB_SLOPE;
  const handle = TAB_SLOPE * SLOPE_HANDLE;

  return [
    `M ${x(0)} ${y(r)}`,
    arc(r, 0),
    `L ${x(slopeStart)} ${y(0)}`,
    `C ${x(slopeStart + handle)} ${y(0)} ${x(slopeEnd - handle)} ${y(t)} ${x(slopeEnd)} ${y(t)}`,
    `L ${x(w - r)} ${y(t)}`,
    arc(w, t + r),
    `L ${x(w)} ${y(h - r)}`,
    arc(w - r, h),
    `L ${x(r)} ${y(h)}`,
    arc(0, h - r),
    "Z",
  ].join(" ");
}

function round(value: number) {
  return Math.round(value * 100) / 100;
}
