// BillFlow mark: a five-stroke tally. Inherits currentColor.
export default function BillFlowIcon({ className = "", size = 32, ...props }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} className={className} role="img" aria-label="BillFlow" {...props}>
      <path stroke="currentColor" strokeWidth="4.5" fill="none" d="M12 9v30M20 9v30M28 9v30M36 9v30M5 33 43 15" />
    </svg>
  );
}
