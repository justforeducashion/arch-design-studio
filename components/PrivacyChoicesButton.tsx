"use client";

export function PrivacyChoicesButton() {
  return (
    <button
      className="footer-privacy-link"
      type="button"
      onClick={() => window.dispatchEvent(new Event("arch-design-studio:open-privacy-choices"))}
    >
      Privacy choices
    </button>
  );
}
