import React, { useState } from 'react';
import Login from './views/Login';
import Dashboard from './views/Dashboard';
import ParentControl from './views/ParentControl';
import './App.css';

function App() {
  // Estados para simular la navegación y datos compartidos
  const [screen, setScreen] = useState('login'); 
  const [maxSpeedLimit, setMaxSpeedLimit] = useState(25); // Control parental (km/h)

  return (
    <div className="app-container">
      {screen === 'login' && (
        <Login onLoginSuccess={() => setScreen('dashboard')} />
      )}
      
      {screen === 'dashboard' && (
        <Dashboard 
          maxSpeedLimit={maxSpeedLimit} 
          onGoToParental={() => setScreen('parental')} 
          onLogout={() => setScreen('login')}
        />
      )}
      
      {screen === 'parental' && (
        <ParentControl 
          maxSpeedLimit={maxSpeedLimit} 
          setMaxSpeedLimit={setMaxSpeedLimit} 
          onBack={() => setScreen('dashboard')} 
        />
      )}
    </div>
  );
}

export default App;