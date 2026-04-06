import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../store/store";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { forgotPassword } from "../store/slices/authSlice";
import {
  setForgotPasswordEmail,
  setForgotPasswordLoading,
  setForgotPasswordSuccess,
  setForgotPasswordError,
  resetForgotPassword,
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
import { Link } from "react-router-dom";

const schema = yup.object({
  email: yup.string().email("Invalid email").required("Email is required"),
});

type FormData = yup.InferType<typeof schema>;

const ForgotPassword: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { forgotPassword: fpState } = useSelector(
    (state: RootState) => state.ui,
  );
  const { email, loading, successMessage, errorMessage } = fpState;

  // const [loading, setLoading] = useState(false);
  // const [successMessage, setSucessMessage] = useState<string | null>();
  // const [errorMessage, setErrorMessage] = useState<string | null>();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: yupResolver(schema),
    defaultValues: {
      email,
    },
  });

  // Clear state on unmount
  useEffect(() => {
    return () => {
      dispatch(resetForgotPassword());
    };
  }, [dispatch]);

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    dispatch(setForgotPasswordEmail(e.target.value));
  };

  const onSubmit = async (data: FormData) => {
    dispatch(setForgotPasswordLoading(true));
    dispatch(setForgotPasswordSuccess(""));
    dispatch(setForgotPasswordError(""));
    try {
      const result = await dispatch(forgotPassword(data)).unwrap();
      dispatch(
        setForgotPasswordSuccess(
          result.message || "Password reset email sent successfully",
        ),
      );
    } catch (err) {
      dispatch(setForgotPasswordError(err as string));
    } finally {
      dispatch(setForgotPasswordLoading(false));
    }
  };

  return (
    <Container maxWidth="sm">
      <Box sx={{ mt: 8 }}>
        <Paper elevation={3} sx={{ p: 4 }}>
          <Typography variant="h4" align="center" gutterBottom>
            Forgot Password
          </Typography>
          <Typography
            variant="body2"
            align="center"
            color="textSecondary"
            sx={{ mb: 3 }}
          >
            Enter your email address and we'll send you a link to reset your
            password.
          </Typography>

          {successMessage && (
            <Alert severity="success" sx={{ mb: 2 }}>
              {successMessage}
            </Alert>
          )}
          {errorMessage && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {errorMessage}
            </Alert>
          )}

          <form onSubmit={handleSubmit(onSubmit)}>
            <TextField
              fullWidth
              label="Email"
              {...register("email")}
              value={email}
              onChange={handleEmailChange}
              error={!!errors.email}
              helperText={errors.email?.message}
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
              {loading ? <CircularProgress size={24} /> : "Send Reset Link"}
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

export default ForgotPassword;
