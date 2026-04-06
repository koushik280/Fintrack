// import { useContext, useEffect } from 'react';
// import { useNavigate } from 'react-router-dom';
// import AppContext from '../context/AppContext';
// import type { User } from '../types/interfaces/inteface';


// const DemoLogin: React.FC = () => {
//   const { dispatch } = useContext(AppContext)!;
//   const navigate = useNavigate();

//   useEffect(() => {
//     // Set demo user
//     const demoUser:User = {
//       id: 'demo',
//       name: 'Demo User',
//       email: 'demo@example.com',
//       plan: 'free',
//       role: 'user',
//     };
//     dispatch({ type: 'UPDATE_USER', payload: demoUser });
//     navigate('/dashboard');
//   }, [dispatch, navigate]);

//   return <div>Logging in as demo user...</div>;
// };

// export default DemoLogin;

