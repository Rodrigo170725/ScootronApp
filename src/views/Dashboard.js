import React, { useState, useEffect } from 'react';

function Dashboard({ maxSpeedLimit, onGoToParental, onLogout }) {
  // Simulando telemetría del monopatín en tiempo real
  const [speed, setSpeed] = useState(0);
  const [battery, setBattery] = useState(85);
  const [antiTheft, setAntiTheft] = useState(false);
  const [hazardAlert, setHazardAlert] = useState(false);

  useEffect(() => {
    // Simulación de velocímetro respetando el límite parental
    const interval = setInterval(() => {
      setSpeed((prev) => {
        const nextSpeed = prev + Math.floor(Math.random() * 5) - 2;
        const currentSpeed = Math.max(0, nextSpeed);
        
        // Alerta de sensores / Frenado seguro si supera el límite o detecta peligro
        if (currentSpeed >= maxSpeedLimit) {
          setHazardAlert(true);
          return maxSpeedLimit; // Frenado/Límite automático
        } else {
          setHazardAlert(false);
          return currentSpeed;
        }
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [maxSpeedLimit]);

  return (
    <div className="view-container">
      <h2>Scootron Dashboard</h2>
      
      {/* Alerta de Sensores / Frenado seguro */}
      {hazardAlert && (
        <div className="alert-banner">
          ⚠️ FRENADO SEGURO ACTIVO: Límite de velocidad alcanzado o sensor activado.
        </div>
      )}

      {/* Indicadores Principales */}
      <div className="stats-grid">
        <div className="stat-card">
          <h3>Velocidad</h3>
          <p className="stat-value">{speed} km/h</p>
          <small>Límite: {maxSpeedLimit} km/h</small>
        </div>
        
        <div className="stat-card">
          <h3>Batería</h3>
          <p className="stat-value">{battery}%</p>
        </div>
      </div>

      {/* Mapa (Simulado por ahora) */}
      <div className="map-placeholder">
        📍 [Mapa: Buscando Monopatín...]
      </div>

      {/* Seguridad Antirobo */}
      <div className="security-section">
        <button 
          className={`btn ${antiTheft ? 'btn-danger' : 'btn-success'}`}
          onClick={() => setAntiTheft(!antiTheft)}
        >
          {antiTheft ? "🔒 Antirobo Activado" : "🔓 Antirobo Desactivado"}
        </button>
      </div>

      <hr />
      <div className="navigation-buttons">
        <button onClick={onGoToParental}>Control Parental</button>
        <button onClick={onLogout} className="btn-secondary">Cerrar Sesión</button>
      </div>
    </div>
  );
}

export default Dashboard;