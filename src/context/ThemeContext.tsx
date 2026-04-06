import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";
import {
  ThemeProvider as MuiThemeProvider,
  createTheme,
} from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";

// Define the shape of the context
interface ThemeContextType {
  mode: "light" | "dark";
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

// eslint-disable-next-line react-refresh/only-export-components
export const useThemeMode = () => {
  const context = useContext(ThemeContext);
  if (!context)
    throw new Error("useThemeMode must be used within a ThemeProvider");
  return context;
};

// Provider component
export const ThemeProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  // Read saved mode from localStorage or default to 'light'
  const [mode, setMode] = useState<"light" | "dark">(() => {
    const saved = localStorage.getItem("themeMode");
    return saved === "dark" ? "dark" : "light";
  });

  // Save mode to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem("themeMode", mode);
  }, [mode]);

  // Create a theme based on the current mode
  // We'll merge your existing custom theme (from theme/index.ts) with the mode
  const theme = createTheme({
    palette: {
      mode,
      primary: {
        main: "#1E2A5E",
        light: "#3A4782",
        dark: "#121A40",
        contrastText: "#ffffff",
      },
      secondary: {
        main: "#6C9EBF",
        light: "#8DB6D1",
        dark: "#4F7A9B",
        contrastText: "#ffffff",
      },
      background: {
        default: mode === "light" ? "#F8F9FC" : "#121212",
        paper: mode === "light" ? "#FFFFFF" : "#1E1E1E",
      },
      text: {
        primary: mode === "light" ? "#1E2A3A" : "#F5F5F5", // much brighter
        secondary: mode === "light" ? "#4A5568" : "#CCCCCC", // brighter
      },
    },
    typography: {
      fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
      h4: { fontWeight: 700, letterSpacing: "-0.02em" },
      h5: { fontWeight: 600 },
      h6: { fontWeight: 600 },
    },
    shape: { borderRadius: 12 },
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            textTransform: "none",
            fontWeight: 600,
            borderRadius: 30,
            padding: "8px 24px",
            transition: "all 0.2s ease-in-out",
            "&:hover": {
              transform: "translateY(-2px)",
              boxShadow: "0 6px 12px rgba(0,0,0,0.1)",
            },
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            transition: "transform 0.2s ease, box-shadow 0.2s ease",
            "&:hover": {
              transform: "translateY(-3px)",
              boxShadow: "0 12px 24px rgba(0,0,0,0.1)",
            },
          },
          elevation1: { boxShadow: "0 4px 12px rgba(0,0,0,0.05)" },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 16,
            transition: "transform 0.2s ease, box-shadow 0.2s ease",
            "&:hover": {
              transform: "translateY(-4px)",
              boxShadow: "0 16px 32px rgba(0,0,0,0.12)",
            },
          },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            background:
              mode === "light"
                ? "linear-gradient(135deg, #1E2A5E 0%, #3A4782 100%)"
                : "linear-gradient(135deg, #121A40 0%, #1E2A5E 100%)",
            boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
          },
        },
      },
      MuiDrawer: {
        styleOverrides: {
          paper: {
            background: mode === "light" ? "#FFFFFF" : "#1E1E1E",
            borderRight: "1px solid",
            borderColor: mode === "light" ? "#E2E8F0" : "#333",
          },
        },
      },
      MuiListItemButton: {
        styleOverrides: {
          root: {
            borderRadius: 12,
            margin: "4px 12px",
            transition: "all 0.2s ease",
            "&:hover": {
              background:
                mode === "light"
                  ? "rgba(30, 42, 94, 0.08)"
                  : "rgba(255,255,255,0.08)",
            },
            "&.Mui-selected": {
              background: "linear-gradient(135deg, #1E2A5E 0%, #3A4782 100%)",
              color: "#ffffff",
              "& .MuiListItemIcon-root": { color: "#ffffff" },
            },
          },
        },
      },
    },
  });

  const toggleTheme = () => {
    setMode((prev) => (prev === "light" ? "dark" : "light"));
  };

  return (
    <ThemeContext.Provider value={{ mode, toggleTheme }}>
      <MuiThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </MuiThemeProvider>
    </ThemeContext.Provider>
  );
};
