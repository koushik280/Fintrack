import { CssBaseline } from "@mui/material";
import { RouterProvider } from "react-router-dom";
import { Provider } from "react-redux";
import router from "./routes/Index";
import { ThemeProvider } from "./context/ThemeContext";
//import theme from "./theme";
import "./index.css";
import { setupInterceptors } from "./api/axiosInterceptor";
import { store } from "./store/store";
setupInterceptors();
function App() {
  return (
    <>
      <Provider store={store}>
        <ThemeProvider>
          <CssBaseline />
          <RouterProvider router={router} />
        </ThemeProvider>
      </Provider>
    </>
  );
}

export default App;
