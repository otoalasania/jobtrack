import { cn } from "cn";

type LogoColor =
  | "shadow"
  | "outline"
  | "card"
  | "divider"
  | "saved"
  | "applied"
  | "interview"
  | "offer"
  | "rejected";

type LogoShape = { color: LogoColor; x: number; y: number; width: number; height: number };

export const LOGO_SHAPES: LogoShape[] = [
  { color: "shadow", x: 3, y: 3, width: 120, height: 34 },
  { color: "outline", x: 0, y: 0, width: 120, height: 34 },
  { color: "card", x: 2, y: 2, width: 116, height: 22 },
  { color: "divider", x: 2, y: 26, width: 116, height: 6 },
  { color: "saved", x: 2, y: 26, width: 22, height: 6 },
  { color: "applied", x: 26, y: 26, width: 21, height: 6 },
  { color: "interview", x: 49, y: 26, width: 22, height: 6 },
  { color: "offer", x: 73, y: 26, width: 21, height: 6 },
  { color: "rejected", x: 96, y: 26, width: 22, height: 6 },
];

export const ICON_SHAPES: LogoShape[] = [
  { color: "shadow", x: 2, y: 2, width: 30, height: 30 },
  { color: "outline", x: 0, y: 0, width: 30, height: 30 },
  { color: "card", x: 2, y: 2, width: 26, height: 18 },
  { color: "saved", x: 2, y: 22, width: 5, height: 6 },
  { color: "applied", x: 7, y: 22, width: 5, height: 6 },
  { color: "interview", x: 12, y: 22, width: 6, height: 6 },
  { color: "offer", x: 18, y: 22, width: 5, height: 6 },
  { color: "rejected", x: 23, y: 22, width: 5, height: 6 },
];

export const LOGO_COLORS: Record<LogoColor, string> = {
  shadow: "#000000",
  outline: "#000000",
  divider: "#000000",
  card: "#ffffff",
  saved: "#ffffff",
  applied: "#ddd3ff",
  interview: "#d9f255",
  offer: "#7fe0c4",
  rejected: "#d2d2d2",
};

const shapeClasses: Record<LogoColor, string> = {
  shadow: "fill-hard-shadow",
  outline: "fill-border",
  divider: "fill-status-foreground",
  card: "fill-card",
  saved: "fill-status-saved",
  applied: "fill-status-applied",
  interview: "fill-status-interview",
  offer: "fill-status-offer",
  rejected: "fill-status-rejected",
};

export const WORD_PATH = "M22.25 6V16.09Q22.25 17.03 21.92 17.8Q21.59 18.58 20.98 19.12Q20.36 19.66 19.5 19.95Q18.64 20.24 17.58 20.24Q15.43 20.24 14.26 19.17Q13.08 18.09 12.76 16.35L15.61 15.77Q15.77 16.67 16.22 17.23Q16.67 17.79 17.58 17.79Q18.34 17.79 18.77 17.3Q19.2 16.81 19.2 15.79V8.47H14.59V6ZM30.05 20.24Q28.85 20.24 27.89 19.87Q26.92 19.5 26.25 18.8Q25.58 18.09 25.22 17.09Q24.86 16.09 24.86 14.83Q24.86 13.56 25.22 12.56Q25.58 11.56 26.25 10.85Q26.92 10.15 27.89 9.78Q28.85 9.41 30.05 9.41Q31.26 9.41 32.22 9.78Q33.18 10.15 33.85 10.85Q34.52 11.56 34.89 12.56Q35.25 13.56 35.25 14.83Q35.25 16.09 34.89 17.09Q34.52 18.09 33.85 18.8Q33.18 19.5 32.22 19.87Q31.26 20.24 30.05 20.24ZM30.05 18.03Q31.05 18.03 31.62 17.41Q32.18 16.79 32.18 15.65V14Q32.18 12.86 31.62 12.24Q31.05 11.62 30.05 11.62Q29.05 11.62 28.49 12.24Q27.93 12.86 27.93 14V15.65Q27.93 16.79 28.49 17.41Q29.05 18.03 30.05 18.03ZM37.25 5.16H40.22V11.54H40.36Q40.74 10.61 41.46 10.01Q42.19 9.41 43.43 9.41Q44.29 9.41 45 9.73Q45.72 10.05 46.23 10.71Q46.74 11.38 47.03 12.4Q47.32 13.42 47.32 14.83Q47.32 16.23 47.03 17.25Q46.74 18.28 46.23 18.94Q45.72 19.6 45 19.92Q44.29 20.24 43.43 20.24Q42.19 20.24 41.46 19.65Q40.74 19.06 40.36 18.11H40.22V20H37.25ZM42.15 17.93Q43.15 17.93 43.69 17.32Q44.23 16.71 44.23 15.63V14.02Q44.23 12.94 43.69 12.33Q43.15 11.72 42.15 11.72Q41.36 11.72 40.79 12.1Q40.22 12.48 40.22 13.3V16.35Q40.22 17.17 40.79 17.55Q41.36 17.93 42.15 17.93ZM55.62 8.47V20H52.62V8.47H48.58V6H59.66V8.47ZM61.62 17.69H64.01V11.96H61.62V9.65H66.98V12.58H67.12Q67.26 12.02 67.51 11.49Q67.76 10.95 68.15 10.54Q68.54 10.13 69.1 9.89Q69.66 9.65 70.43 9.65H71.41V12.38H69.2Q68.1 12.38 67.54 13.03Q66.98 13.68 66.98 14.62V17.69H70.39V20H61.62ZM81.94 20Q81.02 20 80.46 19.53Q79.89 19.06 79.79 18.17H79.69Q79.41 19.2 78.58 19.72Q77.75 20.24 76.54 20.24Q75.04 20.24 74.13 19.43Q73.21 18.62 73.21 17.15Q73.21 15.53 74.4 14.74Q75.58 13.96 77.87 13.96H79.53V13.44Q79.53 12.52 79.1 12.05Q78.67 11.58 77.65 11.58Q76.7 11.58 76.12 11.94Q75.54 12.3 75.12 12.88L73.5 11.44Q74.02 10.55 75.13 9.98Q76.24 9.41 77.99 9.41Q80.11 9.41 81.31 10.38Q82.5 11.36 82.5 13.32V17.85H83.64V20ZM77.67 18.3Q78.45 18.3 78.99 17.91Q79.53 17.53 79.53 16.81V15.57H77.95Q76.12 15.57 76.12 16.79V17.19Q76.12 17.73 76.54 18.01Q76.97 18.3 77.67 18.3ZM90.64 20.24Q89.42 20.24 88.45 19.87Q87.48 19.5 86.8 18.8Q86.13 18.09 85.77 17.09Q85.41 16.09 85.41 14.83Q85.41 13.56 85.77 12.56Q86.13 11.56 86.8 10.85Q87.48 10.15 88.45 9.78Q89.42 9.41 90.62 9.41Q92.33 9.41 93.36 10.1Q94.4 10.79 94.94 11.94L92.65 13.18Q92.37 12.58 91.92 12.18Q91.47 11.78 90.62 11.78Q89.6 11.78 89.05 12.37Q88.5 12.96 88.5 13.98V15.67Q88.5 16.69 89.05 17.28Q89.6 17.87 90.66 17.87Q91.53 17.87 92.02 17.47Q92.51 17.07 92.85 16.43L95.1 17.71Q94.54 18.86 93.46 19.55Q92.39 20.24 90.64 20.24ZM97.54 5.16H100.51V13.58H100.65L102.04 11.96L104.2 9.65H107.61L103.6 13.74L108.03 20H104.5L101.5 15.43L100.51 16.41V20H97.54Z";
export const LETTER_PATH = "M19.74 4V14.09Q19.74 15.03 19.41 15.8Q19.08 16.58 18.47 17.12Q17.86 17.66 17 17.95Q16.13 18.24 15.07 18.24Q12.92 18.24 11.75 17.17Q10.58 16.09 10.26 14.35L13.1 13.77Q13.27 14.67 13.72 15.23Q14.17 15.79 15.07 15.79Q15.83 15.79 16.26 15.3Q16.69 14.81 16.69 13.79V6.47H12.08V4Z";

export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 123 37" role="img" aria-label="JobTrack" className={cn("h-10 w-auto shrink-0", className)}>
      {LOGO_SHAPES.map(({ color, ...rect }, index) => (
        <rect key={index} {...rect} shapeRendering="crispEdges" className={shapeClasses[color]} />
      ))}
      <path d={WORD_PATH} className="fill-card-foreground" />
    </svg>
  );
}
