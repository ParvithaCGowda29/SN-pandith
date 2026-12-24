import "./StatusMark.css";

// Plain-CSS recreation of React Bits' Status Mark (Parvitha, 24 Nov: "copy exactly
// this", no new libraries): dotted idle ring for pending, rotating 0.68 arc on a
// faint track for running, soft-filled green ring with a drawn check for done.
export type StatusMarkStatus = "pending" | "running" | "done";

export function StatusMark({ status, size = 16, color = "var(--blue)" }: { status: StatusMarkStatus; size?: number; color?: string }) {
  return (
    <span className={`sm sm-${status}`} style={{ width: size, height: size, color }} role="img" aria-label={status}>
      <svg className="sm-glyph" viewBox="0 0 24 24" width={size} height={size}>
        <circle className="sm-track" cx="12" cy="12" r="9" transform="rotate(-90 12 12)" />
        <circle className="sm-ring" cx="12" cy="12" r="9" transform="rotate(-90 12 12)" />
        <path className="sm-check" d="M7.5 12.25 10.5 15.25 16.75 8.75" pathLength={1} />
      </svg>
    </span>
  );
}
