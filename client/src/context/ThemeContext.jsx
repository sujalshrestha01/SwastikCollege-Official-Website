import { createContext, useContext, useEffect, useState } from "react";

const ThemeContext = createContext(null);

// Where a visitor's own light/dark choice is remembered. index.html reads the
// same key before the page draws, so a reload doesn't flash the wrong theme.
const STORAGE_KEY = "theme";

function getTimeBasedTheme() {
  const hour = new Date().getHours();

  // Until the visitor picks a theme themselves, follow the time of day:
  // Light mode during the day: 6 AM - 6 PM
  // Dark mode during the night: 6 PM - 6 AM
  return hour >= 6 && hour < 18 ? "light" : "dark";
}

function getSavedTheme() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === "dark" || saved === "light" ? saved : null;
  } catch {
    return null; // storage blocked (e.g. some private browsing modes)
  }
}

export function ThemeProvider({ children }) {
  // A theme the visitor picked earlier wins, including after a reload or a
  // later visit. Otherwise start with the day/night theme.
  const [theme, setTheme] = useState(() => getSavedTheme() || getTimeBasedTheme());
  // True once the visitor has picked a theme. The automatic day/night switch
  // then leaves their choice alone.
  const [manual, setManual] = useState(() => getSavedTheme() !== null);

  useEffect(() => {
    const root = document.documentElement;

    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [theme]);

  // Check the time every minute so the website can automatically switch
  // between day and night mode while the visitor is on the site — unless they
  // have picked a theme themselves.
  useEffect(() => {
    if (manual) return;

    const checkTime = () => {
      setTheme(getTimeBasedTheme());
    };

    const interval = setInterval(checkTime, 60 * 1000);

    return () => clearInterval(interval);
  }, [manual]);

  // The theme button: switch, and remember the choice in this browser.
  const toggleTheme = () => {
    setManual(true);
    setTheme((currentTheme) => {
      const next = currentTheme === "dark" ? "light" : "dark";
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // storage blocked — the choice still applies for this visit
      }
      return next;
    });
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);

  if (!ctx) {
    throw new Error("useTheme must be used within ThemeProvider");
  }

  return ctx;
}
