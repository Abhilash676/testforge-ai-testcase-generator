import { useEffect } from "react";

export function useTheme() {
  useEffect(() => {
    // TODO: Read the saved theme (or the system preference) and toggle the "dark" class
    // TODO: on the document root.
  }, []);
}

export function toggleTheme() {
  // TODO: Flip the "dark" class on the document root and save the choice to localStorage.
}
