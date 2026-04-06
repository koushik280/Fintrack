import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Box, Button, Container, IconButton, Typography } from "@mui/material";
import type { AppDispatch, RootState } from "../store/store";
import { logout } from "../store/slices/authSlice";
import logo from "../assets/logo.svg";
import { useThemeMode } from "../context/ThemeContext";
import { Brightness4, Brightness7 } from "@mui/icons-material";

const AppHeader: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const location = useLocation();
  const { mode, toggleTheme } = useThemeMode();
  const { user } = useSelector((state: RootState) => state.auth);

  const handleLogout = () => {
    navigate("/", { replace: true });
    dispatch(logout());
  };

  const handleScrollTo = (sectionId: string) => {
    if (location.pathname === "/") {
      // On landing page, scroll to the section
      const element = document.getElementById(sectionId);
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    } else {
      // Navigate to home and pass scroll target
      navigate("/", { state: { scrollTo: sectionId } });
    }
  };

  return (
    <Box
      component="header"
      sx={{
        position: "sticky",
        top: 0,
        zIndex: 1000,
        bgcolor: "background.paper",
        borderBottom: 1,
        borderColor: "divider",
        backdropFilter: "blur(8px)",
        backgroundColor: (theme) =>
          `rgba(${theme.palette.background.paper}, 0.9)`,
      }}
    >
      <Container maxWidth="lg">
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            py: 2,
          }}
        >
          {/* Logo + Home Link */}
          <Link
            to="/"
            style={{
              textDecoration: "none",
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <img src={logo} alt="FinTrack" style={{ height: 40 }} />
            <Typography
              variant="h6"
              sx={{ fontWeight: 700, color: "text.primary" }}
            >
              FinTrack
            </Typography>
          </Link>

          {/* Navigation Links */}
          <Box
            sx={{
              display: { xs: "none", md: "flex" },
              gap: 3,
              alignItems: "center",
            }}
          >
            <Button color="inherit" onClick={() => handleScrollTo("features")}>
              Features
            </Button>
            <Button color="inherit" onClick={() => handleScrollTo("faq")}>
              FAQ
            </Button>
            <Button color="inherit" onClick={() => navigate("/pricing")}>
              Pricing
            </Button>
            <IconButton onClick={toggleTheme} color="inherit">
              {mode === "light" ? <Brightness4 /> : <Brightness7 />}
            </IconButton>
            {user ? (
              <>
                <Button color="inherit" onClick={() => navigate("/dashboard")}>
                  Dashboard
                </Button>
                <Button color="inherit" onClick={handleLogout}>
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Button color="inherit" onClick={() => navigate("/login")}>
                  Log In
                </Button>
                <Button color="inherit" onClick={() => navigate("/register")}>
                  Sign Up
                </Button>
              </>
            )}
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

export default AppHeader;
