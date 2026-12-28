/** The teacher's red tick. Give it a label when no text next to it says the same. */
export function Tick({ label }: { label?: string }) {
  return (
    <svg
      className="tick"
      viewBox="0 0 24 24"
      width="20"
      height="20"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <path d="m4 13 5.5 6L20 5" />
    </svg>
  );
}
