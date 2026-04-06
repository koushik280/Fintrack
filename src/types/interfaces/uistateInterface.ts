export interface UiState {
  registerForm: {
    name: string;
    email: string;
    password: string;
  };
  registrationSuccess: boolean;
  // indicates successful registration (to trigger redirect)

  loginForm: {
    email: string;
    password: string;
  };
  loginSuccessMessage: string;

  forgotPassword: {
    email: string;
    loading: boolean;
    successMessage: string | null;
    errorMessage: string | null;
  };
  resetPassword: {
    loading: boolean;
    errorMessage: string | null;
  };
}
