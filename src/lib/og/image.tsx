import { ImageResponse } from "next/og";
import { site } from "@/config/site";

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

type OgProps = {
  title: string;
  subtitle?: string;
  meta?: string;
};

function OgBody({ title, subtitle, meta }: OgProps) {
  const titleSize = title.length > 48 ? 52 : title.length > 32 ? 60 : 72;
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        background: "#0a0a0a",
        padding: "72px 80px",
        position: "relative",
        fontFamily: "system-ui, sans-serif",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 20, maxWidth: 1040 }}>
        <div
          style={{
            fontSize: titleSize,
            fontWeight: 700,
            color: "#fafafa",
            lineHeight: 1.05,
            letterSpacing: "-0.035em",
          }}
        >
          {title}
        </div>
        {subtitle ? (
          <div style={{ fontSize: 26, color: "#d4d4d4", lineHeight: 1.35, maxWidth: 960 }}>{subtitle}</div>
        ) : null}
        {meta ? <div style={{ fontSize: 22, color: "#737373", marginTop: 4 }}>{meta}</div> : null}
      </div>
      <div
        style={{
          position: "absolute",
          bottom: 48,
          left: 80,
          fontSize: 20,
          fontWeight: 600,
          color: "#525252",
          letterSpacing: "-0.02em",
        }}
      >
        {site.name}
      </div>
    </div>
  );
}

export function renderOgImage(props: OgProps) {
  return new ImageResponse(<OgBody {...props} />, { ...ogSize });
}

export function truncateOg(text: string, max: number) {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (normalized.length <= max) return normalized;
  return `${normalized.slice(0, max - 1).trimEnd()}…`;
}