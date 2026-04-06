import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, Link, useLocation } from "react-router-dom";
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Box,
  Alert,
  CircularProgress,
} from "@mui/material";
import { login, clearError } from "../store/slices/authSlice";
import {
  updateLoginForm,
  clearLoginForm,
  setLoginSuccessMessage,
  clearLoginSuccessMessage,
} from "../store/slices/uiSlice";
import type { AppDispatch, RootState } from "../store/store";
import { createcheckOutSession } from "../store/slices/paymentSlice";

const Login: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const location = useLocation();

  const { isLoading, error, user } = useSelector(
    (state: RootState) => state.auth,
  );

  const { loginForm, loginSuccessMessage } = useSelector(
    (state: RootState) => state.ui,
  );

  //const from = location.state?.from?.pathname || "/dashboard";
  //console.log("Login page accessed, redirect after login to:", from);

  // Store success message from location state (e.g., after registration)
  useEffect(() => {
    const message = location.state?.message;
    if (message) {
      dispatch(setLoginSuccessMessage(message));
    }
  }, [location.state?.message, dispatch]);

  // useEffect(() => {
  //   if (user) {
  //     // Redirect based on role
  //     if (user.role === "admin") {
  //       navigate("/admin");
  //     } else {
  //       navigate(from, { replace: true });
  //     }
  //   }
  // }, [user, navigate, from, dispatch]);

  useEffect(() => {
    if (user) {
      const shouldUpgrade = location.state?.upgrade;
      const upgradePlan = location.state?.plan;

      if (shouldUpgrade && upgradePlan) {
        // Immediately create a checkout session and go to payment page
        const createSession = async () => {
          const result = await dispatch(
            createcheckOutSession({ plan: upgradePlan }),
          );
          if (createcheckOutSession.fulfilled.match(result)) {
            const { mockPaymentUrl } = result.payload;
            window.location.href = mockPaymentUrl;
          } else {
            // If creation fails, fallback to dashboard
            navigate("/dashboard", { replace: true });
          }
        };
        createSession();
      } else if (user.role === "admin") {
        navigate("/admin", { replace: true });
      } else {
        navigate(location.state?.from?.pathname || "/dashboard", {
          replace: true,
        });
        dispatch(setLoginSuccessMessage(`Welcome back, ${user.name}!`));
      }
    }
  }, [user, navigate, location.state, dispatch]);

  // Clear auth error on unmount
  useEffect(() => {
    return () => {
      dispatch(clearError());
    };
  }, [dispatch]);

  // Clear login form and success message on unmount
  useEffect(() => {
    return () => {
      dispatch(clearLoginForm());
      dispatch(clearLoginSuccessMessage());
    };
  }, [dispatch]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    dispatch(updateLoginForm({ [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    dispatch(login(loginForm));
  };

  const handleCloseSuccessMessage = () => {
    dispatch(clearLoginSuccessMessage());
  };

  return (
    <Container maxWidth="sm">
      <Box sx={{ mt: 8 }}>
        <Paper elevation={3} sx={{ p: 4 }}>
          <Typography variant="h4" align="center" gutterBottom>
            Welcome Back
          </Typography>
          <Typography
            variant="body2"
            align="center"
            color="textSecondary"
            sx={{ mb: 3 }}
          >
            Sign in to your FinTrack account
          </Typography>

          {loginSuccessMessage && (
            <Alert
              severity="success"
              sx={{ mb: 2 }}
              onClose={handleCloseSuccessMessage}
            >
              {loginSuccessMessage}
            </Alert>
          )}
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit}>
            <TextField
              fullWidth
              label="Email"
              name="email"
              type="email"
              value={loginForm.email}
              onChange={handleChange}
              margin="normal"
              required
            />
            <TextField
              fullWidth
              label="Password"
              name="password"
              type="password"
              value={loginForm.password}
              onChange={handleChange}
              margin="normal"
              required
            />
            <Box sx={{ mt: 1, textAlign: "right" }}>
              <Link to="/forgot-password" style={{ textDecoration: "none" }}>
                Forgot password?
              </Link>
            </Box>
            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              disabled={isLoading}
              sx={{ mt: 2 }}
            >
              {isLoading ? <CircularProgress size={24} /> : "Sign In"}
            </Button>
          </form>

          <Box sx={{ mt: 2, textAlign: "center" }}>
            <Typography variant="body2">
              Don't have an account?{" "}
              <Link to="/register" style={{ textDecoration: "none" }}>
                Sign up
              </Link>
            </Typography>
          </Box>
        </Paper>
      </Box>
    </Container>
  );
};

export default Login;
