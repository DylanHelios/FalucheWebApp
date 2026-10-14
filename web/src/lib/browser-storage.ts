// Preferences remain usable for the current session if the browser refuses
// storage access (including access to the localStorage getter itself).
export function readBrowserPreference(key: string): string | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage.getItem(key)
  } catch {
    return null
  }
}

export function writeBrowserPreference(key: string, value: string): void {
  try {
    if (typeof window !== "undefined") window.localStorage.setItem(key, value)
  } catch {
    // Persistence is optional; consumers retain their in-memory state.
  }
}
