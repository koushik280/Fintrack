// import { useContext, useEffect } from 'react';
// import { useNavigate } from 'react-router-dom';
// import AppContext from '../context/AppContext';
// import type { User } from '../types/interfaces/inteface';

// const DemoAdminLogin: React.FC = () => {
//   const { dispatch } = useContext(AppContext)!;
//   const navigate = useNavigate();

//   useEffect(() => {
//     // Set demo user
//     const demoUser:User = {
//       id: 'demo',
//       name: 'Demo User',
//       email: 'demo@example.com',
//       plan: 'free',
//       role: 'admin',
//     };
//     dispatch({ type: 'UPDATE_USER', payload: demoUser });
//     navigate('/admin');
//   }, [dispatch, navigate]);

//   return <div>Logging in as demo Admin...</div>;
// };

// export default DemoAdminLogin ;

const DemoAdminLogin = () => {
  return (
    <div>
      
    </div>
  )
}

export default DemoAdminLogin
