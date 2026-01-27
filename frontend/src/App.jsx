import { useState } from 'react';
import AuthContainer from './AuthContainer';
import ChatLayout from './components/ChatLayout';
import { ChatProvider } from './context/ChatContext';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css'; // Ensure icons are available
import './App.css';
import './ChatTheme.css';

function App() {
  const [user, setUser] = useState(null);

  return (
    <div className="app-wrapper">
      {!user ? (
        <AuthContainer onLoginSuccess={setUser} />
      ) : (
        <ChatProvider user={user}>
          <ChatLayout onLogout={() => {
            localStorage.removeItem('user');
            setUser(null);
          }} />
        </ChatProvider>
      )}
    </div>
  );
}

export default App;
