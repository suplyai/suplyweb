import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

// The design system's body sizes (text-xl-body, text-l-body, text-body) are font sizes.
// Without this, tailwind-merge reads them as text colours and drops them next to text-gray-60.
const twMerge = extendTailwindMerge({
  extend: { classGroups: { "font-size": [{ text: ["xl-body", "l-body", "body"] }] } },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
