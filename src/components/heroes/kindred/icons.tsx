import type { FeatureIconName } from "./copy";

// Brand mark: a speech bubble with an "ñ" tilde cut out of it (language + Spanish), 16×18 like the reference.
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 18" width={16} height={18} aria-hidden="true" focusable="false" className={className}>
      <mask id="kindred-mark-tilde" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="18">
        <rect width="16" height="18" fill="#fff" />
        <path
          d="M4.6 9.1c.9-1.6 2.1-2 3.4-1.1s2.5.5 3.4-1.1"
          fill="none"
          stroke="#000"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </mask>
      <path
        mask="url(#kindred-mark-tilde)"
        fill="currentColor"
        d="M4.2 1.5h7.6A4.2 4.2 0 0 1 16 5.7v4.6a4.2 4.2 0 0 1-4.2 4.2H6.6l-3.7 2.9c-.6.5-1.4 0-1.3-.8l.3-2.4A4.2 4.2 0 0 1 0 10.3V5.7a4.2 4.2 0 0 1 4.2-4.2Z"
      />
    </svg>
  );
}

// Filled glyphs on a 20-unit grid, optically balanced to ~16 units of ink like the reference logos.
const FEATURE_PATHS: Record<FeatureIconName, string> = {
  // Rounded screen with a play triangle cut out.
  videos:
    "M5 3.5h10A3 3 0 0 1 18 6.5v7a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3v-7a3 3 0 0 1 3-3Zm3.6 3.9v5.2c0 .5.5.8.9.5l4-2.6a.6.6 0 0 0 0-1l-4-2.6c-.4-.3-.9 0-.9.5Z",
  // Video camera: body + lens wedge.
  live: "M4.2 5h6.6a2.7 2.7 0 0 1 2.7 2.7v4.6a2.7 2.7 0 0 1-2.7 2.7H4.2a2.7 2.7 0 0 1-2.7-2.7V7.7A2.7 2.7 0 0 1 4.2 5Zm10.3 3.4 2.9-2c.5-.3 1.1 0 1.1.6v6c0 .6-.6.9-1.1.6l-2.9-2V8.4Z",
  // Two people, the second one slightly behind.
  groups:
    "M7.2 3.6a3 3 0 1 1 0 6 3 3 0 0 1 0-6Zm0 7.4c3 0 5.5 2.2 5.5 5v.6c0 .5-.4.9-.9.9H2.6a.9.9 0 0 1-.9-.9V16c0-2.8 2.5-5 5.5-5Zm6.6-6.6a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5Zm.3 6.6c2.5.2 4.2 2.1 4.2 4.4v.6c0 .5-.4.9-.9.9h-2.7c.1-.3.2-.6.2-.9V16c0-1.9-.8-3.6-2.1-4.8.4-.1.9-.2 1.3-.2Z",
  // Speech bubble with three dots cut out.
  arabic:
    "M5 3h10a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H9.6l-3.8 2.8c-.5.4-1.3 0-1.2-.7l.2-2.2A3 3 0 0 1 2 12V6a3 3 0 0 1 3-3Zm.5 6a1.1 1.1 0 1 0 2.2 0 1.1 1.1 0 0 0-2.2 0Zm3.4 0a1.1 1.1 0 1 0 2.2 0 1.1 1.1 0 0 0-2.2 0Zm3.4 0a1.1 1.1 0 1 0 2.2 0 1.1 1.1 0 0 0-2.2 0Z",
  // Rosette: medal ring with two ribbon tails.
  certificate:
    "M10 1.5a6 6 0 1 1 0 12 6 6 0 0 1 0-12Zm0 3.4a2.6 2.6 0 1 0 0 5.2 2.6 2.6 0 0 0 0-5.2ZM6.1 13.6a7.4 7.4 0 0 0 3 1.3l-1.3 3.9c-.2.5-.8.6-1.1.2l-.9-1.1-1.4.3c-.5.1-.9-.4-.7-.9l1.5-3.7Zm7.8 0 1.5 3.7c.2.5-.2 1-.7.9l-1.4-.3-.9 1.1c-.3.4-.9.3-1.1-.2l-1.3-3.9a7.4 7.4 0 0 0 3-1.3Z",
  // Phone with a small speaker slot.
  phone:
    "M7 1.5h6a2.5 2.5 0 0 1 2.5 2.5v12a2.5 2.5 0 0 1-2.5 2.5H7A2.5 2.5 0 0 1 4.5 16V4A2.5 2.5 0 0 1 7 1.5Zm1.6 13.6a.7.7 0 0 0 0 1.4h2.8a.7.7 0 0 0 0-1.4H8.6Z",
};

export function FeatureIcon({ name }: { name: FeatureIconName }) {
  return (
    <svg viewBox="0 0 20 20" width={17} height={17} aria-hidden="true" focusable="false" className="shrink-0">
      <path fill="currentColor" fillRule="evenodd" clipRule="evenodd" d={FEATURE_PATHS[name]} />
    </svg>
  );
}
