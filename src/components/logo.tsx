import { cn } from "cn";

// The JobTrack logo: a little computer window with three board columns in it, getting shorter
// like a job search does (many saved, fewer interviews, one offer), next to the name.
// This is the one place for the mark's shapes and colors. icon.svg and docs/logo-*.svg are
// plain files that can't import it, so update them too if the mark changes.

type MarkColor = "shadow" | "outline" | "lime" | "black" | "grape" | "white";

// Drawn in this order on a 32×32 grid.
export const MARK_SHAPES: { color: MarkColor; x: number; y: number; width: number; height: number }[] = [
  { color: "shadow", x: 4, y: 4, width: 28, height: 28 },
  { color: "outline", x: 0, y: 0, width: 28, height: 28 },
  { color: "lime", x: 2, y: 2, width: 24, height: 6 },
  { color: "black", x: 21, y: 4, width: 3, height: 2 },
  { color: "grape", x: 2, y: 10, width: 24, height: 16 },
  { color: "white", x: 5, y: 10, width: 4, height: 13 },
  { color: "white", x: 12, y: 10, width: 4, height: 9 },
  { color: "lime", x: 19, y: 10, width: 4, height: 5 },
];

// Generated images can't read CSS variables, so they use these. The page itself uses markClasses.
export const MARK_COLORS: Record<MarkColor, string> = {
  shadow: "#000000",
  outline: "#000000",
  lime: "#d9f255",
  black: "#000000",
  grape: "#43269a",
  white: "#ffffff",
};

// The outline and shadow follow the theme, or they would disappear on dark backgrounds.
const markClasses: Record<MarkColor, string> = {
  shadow: "fill-hard-shadow",
  outline: "fill-border",
  lime: "fill-lime",
  black: "fill-black",
  grape: "fill-grape",
  white: "fill-white",
};

// "JobTrack" in Pixelify Sans SemiBold, turned into a path so it looks the same everywhere
// (README, social cards). Placed to the right of the mark, in a 176×32 box.
export const WORD_PATH = "M42.54 25.32V22.85H40V16.77H43.38V21.78H50.18V10.41H42.54V6.84H51.02V9.34H53.59V22.85H51.02V25.32ZM59.6 25.32V22.85H57.06V14.32H59.6V11.82H68.08V14.32H70.65V22.85H68.08V25.32ZM60.44 21.78H67.24V15.36H60.44ZM76.66 25.32V22.85H74.11V6.84H77.5V11.82H85.12V14.32H87.7V22.85H85.13V25.32ZM77.5 21.78H84.3V15.36H77.5ZM96.25 25.32V10.41H94.55V12.89H91.17V9.34H93.71V6.84H102.19V9.34H104.76V12.89H101.35V10.41H99.66V25.32ZM108.23 25.32V14.32H110.77V11.82H119.25V14.32H121.82V17.84H118.41V15.36H111.61V25.32ZM127.83 25.32V22.85H125.29V14.32H127.83V11.82H136.3V14.32H138.89V21.78H141.44V25.32H138.04V22.85H136.3V25.32ZM128.67 21.78H135.47V15.36H128.67ZM147.46 25.32V22.85H144.91V14.32H147.46V11.82H155.93V14.32H158.5V17.84H155.1V15.36H148.3V21.78H155.1V19.28H158.5V22.85H155.93V25.32ZM161.97 25.32V6.84H165.35V16.77H167.05V14.32H172.15V11.82H175.56V15.36H172.98V17.84H167.89V19.28H172.99V21.78H175.56V25.32H172.15V22.85H167.05V20.34H165.35V25.32Z";

function MarkShapes() {
  return MARK_SHAPES.map(({ color, ...rect }, index) => (
    <rect key={index} {...rect} shapeRendering="crispEdges" className={markClasses[color]} />
  ));
}

export function Logo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 176 32"
      fill="currentColor"
      role="img"
      aria-label="JobTrack"
      className={cn("h-8 w-auto shrink-0", className)}
    >
      <MarkShapes />
      <path d={WORD_PATH} />
    </svg>
  );
}

// Just the mark, where there's no room for the name.
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={cn("size-8 shrink-0", className)}>
      <MarkShapes />
    </svg>
  );
}
