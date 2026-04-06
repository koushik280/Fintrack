// // Import React and the useContext hook for accessing context
// import React, { useContext } from 'react';
// // Import Navigate component from react-router-dom to perform redirects
// import { Navigate } from 'react-router-dom';
// // Import the AppContext to access global authentication/user state
// //import AppContext from '../context/AppContext';

// // Define the props interface for AdminRoute component
// // It expects a single prop 'children' which is the content to render if authorized
// interface AdminRouteProps {
//   children: React.ReactNode; // ReactNode can be any renderable content (JSX, strings, fragments, etc.)
// }

// // Define the AdminRoute component as a Functional Component with the props type
// const AdminRoute: React.FC<AdminRouteProps> = ({ children }) => {
//   // Access the global state from AppContext.
//   // The '!' (non-null assertion) tells TypeScript that we are certain the context is provided
//   // (i.e., the component is used inside an <AppProvider>).
//   //const { state } = useContext(AppContext)!;
//   // Destructure the user object from state (could be null if not logged in)
//   const { user } = state;

//   // Authorization check: if there is no user OR the user's role is not 'admin'
//   if (!user || user.role !== 'admin') {
//     // Redirect to the dashboard page.
//     // <Navigate> replaces the current entry in the history stack (replace prop) instead of pushing.
//     // This prevents the user from going back to the protected page via browser back button.
//     return <Navigate to="/dashboard" replace />;
//   }

//   // If the user is an admin, render the children (the protected content)
//   return <>{children}</>;
// };

// // Export the component for use in route definitions
// export default AdminRoute;

export default function AdminRoute() {
  return (
    <div>
      
    </div>
  )
}
