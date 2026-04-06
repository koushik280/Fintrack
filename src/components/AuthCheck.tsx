// import React, { useEffect, useState } from "react";
// import { useDispatch} from "react-redux";
// import type { AppDispatch } from "../store/store";
// import { getCurrentUser } from "../store/slices/authSlice";
// import { CircularProgress, Box } from "@mui/material";

// const AuthCheck: React.FC<{ children: React.ReactNode }> = ({ children }) => {
//   const dispatch = useDispatch<AppDispatch>();
//   //const { isLoading } = useSelector((state: RootState) => state.auth);
// //   const [initialCheckDone, setInitialCheckDone] = useState(false);

//   useEffect(() => {
//     const checkAuth = async () => {
//       console.log("AuthCheck: starting");
//       await dispatch(getCurrentUser());
//       console.log("AuthCheck: done");
//     //   setInitialCheckDone(true);
//     };
//     checkAuth();
//   }, [dispatch]);

// //   if (!initialCheckDone) {
// //     return (
// //       <Box
// //         sx={{
// //           display: "flex",
// //           justifyContent: "center",
// //           alignItems: "center",
// //           height: "100vh",
// //         }}
// //       >
// //         <CircularProgress />
// //       </Box>
// //     );
// //   }

//   return <>{children}</>;
// };

// export default AuthCheck;
