import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../store/store";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import {
  schema,
  type ResetPasswordSchema,
} from "../validation/resetPasswordSchema";
import { resetPassword } from "../store/slices/authSlice";
import {
  setResetPasswordLoading,
  setResetPasswordError,
  resetResetPassword,
} from "../store/slices/uiSlice";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Container,
  Paper,
  TextField,
  Typography,
} from "@mui/material";

const ResetPassWord: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const location = useLocation();
  const { resetPassword: rpState } = useSelector(
    (state: RootState) => state.ui,
  );
  const { loading, errorMessage } = rpState;

  // const [loading, setLoading] = useState(false);
  // const [errorMessage, setErrorMessage] = useState<string | null>();

  // Get token from URL query parameter
  const token = new URLSearchParams(location.search).get("token");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordSchema>({
    resolver: yupResolver(schema),
  });

  // Clear any previous error when the component mounts/unmounts
  useEffect(() => {
    return () => {
      dispatch(resetResetPassword());
    };
  }, [dispatch]);

  const onSubmit = async (data: ResetPasswordSchema) => {
    if (!token) {
      //
      dispatch(setResetPasswordError("Invalid password reset link"));
      return;
    }
    dispatch(setResetPasswordLoading(true));
    dispatch(setResetPasswordError(null));
    // setLoading(true);
    // setErrorMessage(null);
    try {
      await dispatch(
        resetPassword({ token, newpassword: data.newpassword }),
      ).unwrap();
      navigate("/login", {
        state: { message: "Password reset successful! Please log in." },
      });
    } catch (error) {
      // setErrorMessage(
      //   (error as string) ||
      //     "Failed to reset password. The link may have expired.",
      // );
      dispatch(
        setResetPasswordError(
          (error as string) ||
            "Failed to reset password. The link may have expired.",
        ),
      );
    } finally {
      dispatch(setResetPasswordLoading(false));
    }
  };
  if (!token) {
    return (
      <Container maxWidth="sm">
        <Box sx={{ mt: 8 }}>
          <Paper elevation={3} sx={{ p: 4 }}>
            <Alert severity="error">
              Invalid password reset link. No token provided.
            </Alert>
            <Box sx={{ mt: 2, textAlign: "center" }}>
              <Link to="/forgot-password">Request a new reset link</Link>
            </Box>
          </Paper>
        </Box>
      </Container>
    );
  }
  return (
    <Container maxWidth="sm">
      <Box sx={{ mt: 8 }}>
        <Paper elevation={3} sx={{ p: 4 }}>
          <Typography variant="h4" align="center" gutterBottom>
            Set New Password
          </Typography>
          <Typography
            variant="body2"
            align="center"
            color="textSecondary"
            sx={{ mb: 3 }}
          >
            Enter your new password below.
          </Typography>

          {errorMessage && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {errorMessage}
            </Alert>
          )}

          <form onSubmit={handleSubmit(onSubmit)}>
            <TextField
              fullWidth
              label="New Password"
              type="password"
              {...register("newpassword")}
              error={!!errors.newpassword}
              helperText={errors.newpassword?.message}
              margin="normal"
            />
            <TextField
              fullWidth
              label="Confirm Password"
              type="password"
              {...register("confirmpassword")}
              error={!!errors.confirmpassword}
              helperText={errors.confirmpassword?.message}
              margin="normal"
            />
            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              disabled={loading}
              sx={{ mt: 2 }}
            >
              {loading ? <CircularProgress size={24} /> : "Reset Password"}
            </Button>
          </form>

          <Box sx={{ mt: 2, textAlign: "center" }}>
            <Typography variant="body2">
              Remember your password?{" "}
              <Link to="/login" style={{ textDecoration: "none" }}>
                Sign in
              </Link>
            </Typography>
          </Box>
        </Paper>
      </Box>
    </Container>
  );
};

export default ResetPassWord;
