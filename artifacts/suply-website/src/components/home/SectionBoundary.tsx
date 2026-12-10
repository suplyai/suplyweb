import { Component, type ReactNode } from "react";

/**
 * Keeps one homepage section's failure from blanking the whole page. The brief
 * and the story are built from an AI lookup, so a malformed profile should cost
 * one section, not the visit. The error still reaches the console.
 */
export class SectionBoundary extends Component<{ name: string; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.error(`[home] the "${this.props.name}" section failed to render`, error);
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
