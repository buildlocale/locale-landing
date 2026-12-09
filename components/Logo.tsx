// Locale brand marks, same shapes as the main site (locale-templates/components/LocaleLogo.tsx).
const INDIGO = "#2a3fd6";

const PIN_PATH = "M12 32 L2.4 19.2 A12 12 0 1 1 21.6 19.2 Z";
const CURSOR_PATH = "M8.6 5.2 V19.4 L12 16.3 L14.3 21.2 L16.6 20.1 L14.3 15.3 L18.8 15 Z";

export function LocalePin({
  className,
  style,
  pin = INDIGO,
  cursor = "#ffffff",
}: {
  className?: string;
  style?: React.CSSProperties;
  pin?: string;
  cursor?: string;
}) {
  return (
    <svg viewBox="0 0 24 32" className={className} style={style} aria-hidden="true">
      <path d={PIN_PATH} fill={pin} />
      <path d={CURSOR_PATH} fill={cursor} />
    </svg>
  );
}

/** Horizontal wordmark: the pin replaces the "o". */
export function LocaleWordmark({ className, light = false }: { className?: string; light?: boolean }) {
  return (
    <span className={`wordmark${light ? " wordmark-light" : ""}${className ? ` ${className}` : ""}`} aria-label="Locale">
      <span aria-hidden="true">
        l
        <LocalePin className="wordmark-pin" pin={light ? "#ffffff" : INDIGO} cursor={light ? INDIGO : "#ffffff"} />
        cale
      </span>
    </span>
  );
}
