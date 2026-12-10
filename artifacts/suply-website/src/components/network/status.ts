import type { Connectivity } from "@/data/hubble-lanes";

/**
 * Connectivity status colours for the route simulator, from the design
 * tokens: signal for live coverage, a fainter signal for partial coverage,
 * warning for opportunistic check-ins and grey for silent legs.
 */
export const STATUS: Record<
  Connectivity,
  { hex: string; bar: string; dot: string; chip: string; label: string }
> = {
  high: {
    hex: "#45ed7d",
    bar: "bg-signal",
    dot: "bg-signal",
    chip: "bg-signal-soft text-signal-deep",
    label: "Well connected",
  },
  medium: {
    hex: "#8fe0aa",
    bar: "bg-signal/55",
    dot: "bg-success",
    chip: "bg-sage-10 text-sage-60",
    label: "Connected",
  },
  low: {
    hex: "#ffa25b",
    bar: "bg-warning",
    dot: "bg-warning",
    chip: "bg-warning-light text-warning-deep",
    label: "Opportunistic",
  },
  none: {
    hex: "#8c8988",
    bar: "bg-gray-20",
    dot: "bg-gray-40",
    chip: "bg-gray-10 text-gray-60",
    label: "No transmission",
  },
};
