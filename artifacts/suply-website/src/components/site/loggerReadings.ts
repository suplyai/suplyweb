/**
 * One logger's export, as the old way sees it: a spreadsheet of readings,
 * every 15 minutes, with an excursion buried in it. Shared by the How it
 * works hero and the start of the homepage journey.
 */

/** Readings every 15 minutes from 21:00 on 2 November: temperature (°C) and relative humidity (%). Rows 20–26 are the excursion. */
export const READINGS: Array<[number, number]> = [
  [1.1, 90.4], [1.3, 91.9], [1.2, 91.7], [1.2, 91.5], [1.0, 91.4], [0.8, 89.8], [1.0, 88.5], [1.1, 89.2],
  [1.2, 89.6], [1.4, 89.9], [1.1, 91.5], [1.0, 92.4], [0.9, 91.4], [0.8, 90.7], [1.2, 90.3], [1.3, 88.9],
  [1.2, 88.4], [1.3, 89.8], [0.9, 90.6], [0.9, 91.0], [2.9, 87.5], [4.6, 84.1], [6.4, 80.2], [7.8, 77.6],
  [7.5, 78.3], [5.6, 81.9], [3.4, 85.8], [0.9, 90.9], [1.2, 91.6], [1.2, 91.5], [1.3, 92.0], [1.3, 91.2],
  [0.9, 89.3], [0.9, 88.9], [1.0, 89.3], [1.0, 89.2], [1.4, 90.2], [1.3, 92.0], [1.1, 92.0], [1.1, 91.2],
  [0.8, 91.1], [0.9, 90.0], [1.2, 88.5], [1.2, 88.9], [1.4, 89.9], [1.2, 90.2], [0.9, 91.3], [1.0, 92.5],
];
export const SPIKE: [number, number] = [20, 26];
/** The date and time of reading `i`. */
export function stamp(i: number): [string, string] {
  const minutes = 21 * 60 + i * 15;
  const day = minutes >= 24 * 60 ? 3 : 2;
  const m = minutes % (24 * 60);
  return [`2026-11-0${day}`, `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`];
}
