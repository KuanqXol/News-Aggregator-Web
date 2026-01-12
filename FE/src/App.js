import './App.scss';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Nav from './components/Navigation/Nav';
import Footer from './components/Footer/Footer'
import ChatGeminiMinimal from './components/chatGPT';
import {
  BrowserRouter as Router,
  useLocation
} from "react-router-dom";
import { useEffect, useState } from 'react';
import AppRoutes from './routes/AppRoutes';

const AppContent = () => {
  const [account, setAccount] = useState({});
  const location = useLocation();

  useEffect(() => {
    let session = sessionStorage.getItem('account');
    if (session) {
      setAccount(JSON.parse(session));
    }
  }, []);

  const hideNavRoutes = ['/login', '/register', '/forgot-password'];
  const shouldHideNav = hideNavRoutes.includes(location.pathname.toLowerCase());

  return (
    <>
      {!shouldHideNav && (
        <div className='app-header'>
          <Nav />
        </div>
      )}
      {!shouldHideNav && (
        <div className="app-chatgpt">
          <ChatGeminiMinimal />
        </div>
      )}
      <div className='app-container'>
        <AppRoutes />
      </div>

      {!shouldHideNav && (
        <div className='app-header'>
          <Footer />
        </div>
      )}
      <ToastContainer
        position="top-right"
        autoClose={2000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
    </>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
