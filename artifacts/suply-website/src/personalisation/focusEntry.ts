/** Asks the hero to show its website field, for a visitor whose page is already tailored to a chosen cargo. */
export const WEBSITE_FIELD_EVENT = "suply:website-field";

/** Scroll to the top and focus the visible website field in the hero. */
export function goToWebsiteField(): void {
  window.dispatchEvent(new Event(WEBSITE_FIELD_EVENT));
  window.scrollTo({ top: 0, behavior: "smooth" });
  // Looked up after the hero has had a moment to show the field.
  window.setTimeout(() => {
    const field = Array.from(document.querySelectorAll<HTMLInputElement>("input[data-personalise-input]")).find(
      (el) => el.offsetParent !== null,
    );
    field?.focus({ preventScroll: true });
  }, 450);
}
