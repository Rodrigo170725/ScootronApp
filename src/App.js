// Title: ScootronApp App.js Completo con Mapa y Persistencia
// filepath: src/App.js
import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';

// 1. Configuración del Icono del Monopatín para el Mapa
const scooterIcon = new L.Icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/3063/3063836.png', 
  iconSize: [40, 40],
  iconAnchor: [20, 40],
  popupAnchor: [0, -40]
});

// 2. Importación Segura del Lector de Huellas para Capacitor Móvil
let NativeBiometric = null;
try {
  const BiometricPlugin = require('capacitor-native-biometric');
  if (BiometricPlugin) NativeBiometric = BiometricPlugin.NativeBiometric;
} catch (e) {
  console.log("Capacitor Biometric no disponible en Web. Usando entorno simulado.");
}

export default function App() {
  // --- ESTADOS DE FLUJO ---
  const [currentScreen, setCurrentScreen] = useState('login'); 
  const [currentUser, setCurrentUser] = useState(null);
  
  // --- ESTADOS CON PERSISTENCIA (LOCALSTORAGE) ---
  const [maxSpeed, setMaxSpeed] = useState(() => {
    const saved = localStorage.getItem('scootron_max_speed');
    return saved ? Number(saved) : 20;
  });

  const [parentPin, setParentPin] = useState(() => {
    const saved = localStorage.getItem('scootron_parent_pin');
    return saved ? saved : '1234';
  });

  const [sensorBraking, setSensorBraking] = useState(() => {
    const saved = localStorage.getItem('scootron_sensor_braking');
    return saved !== 'false'; 
  });

  // --- TELEMETRÍA SIMULADA (Heraldo del Hardware) ---
  const [currentSpeed, setCurrentSpeed] = useState(0);
  const [batteryLevel, setBatteryLevel] = useState(92);
  const [antiTheftMode, setAntiTheftMode] = useState(false);

  // Guardado automático en memoria del dispositivo cuando cambian los ajustes
  useEffect(() => {
    localStorage.setItem('scootron_max_speed', maxSpeed);
  }, [maxSpeed]);

  useEffect(() => {
    localStorage.setItem('scootron_parent_pin', parentPin);
  }, [parentPin]);

  useEffect(() => {
    localStorage.setItem('scootron_sensor_braking', sensorBraking);
  }, [sensorBraking]);

  // Simulador del motor en movimiento respetando el Control Parental
  useEffect(() => {
    if (currentScreen !== 'dashboard') return;

    const interval = setInterval(() => {
      setCurrentSpeed((prev) => {
        let change = Math.floor(Math.random() * 5) - 2; 
        let nextSpeed = prev + change;
        if (nextSpeed < 0) nextSpeed = 0;
        
        // El limitador corta la corriente si se excede el máximo permitido
        if (nextSpeed > maxSpeed) return maxSpeed;
        return nextSpeed;
      });

      setBatteryLevel((prev) => (prev <= 5 ? 95 : prev - 1));
    }, 1500);

    return () => clearInterval(interval);
  }, [currentScreen, maxSpeed]);

  return (
    <div style={styles.appWrapper}>
      <style>{globalCSS}</style>

      {currentScreen === 'login' && (
        <LoginView onLoginSuccess={(user) => { setCurrentUser(user); setCurrentScreen('dashboard'); }} />
      )}

      {currentScreen === 'dashboard' && (
        <DashboardView 
          currentUser={currentUser}
          currentSpeed={currentSpeed}
          batteryLevel={batteryLevel}
          maxSpeed={maxSpeed}
          antiTheftMode={antiTheftMode}
          setAntiTheftMode={setAntiTheftMode}
          sensorBraking={sensorBraking}
          onOpenParental={() => setCurrentScreen('parental')}
          onLogout={() => { setCurrentUser(null); setCurrentScreen('login'); }}
        />
      )}

      {currentScreen === 'parental' && (
        <ParentalControlView 
          maxSpeed={maxSpeed} setMaxSpeed={setMaxSpeed}
          parentPin={parentPin} setParentPin={setParentPin}
          sensorBraking={sensorBraking} setSensorBraking={setSensorBraking}
          onBack={() => setCurrentScreen('dashboard')}
        />
      )}
    </div>
  );
}

// ==========================================
// VISTA: INICIO DE SESIÓN CON HUELLA DIGITAL
// ==========================================
function LoginView({ onLoginSuccess }) {
  const [username, setUsername] = useState('Conductor Principal');
  const [isScanning, setIsScanning] = useState(false);
  const [scanMessage, setScanMessage] = useState('Presiona el lector digital para iniciar');

  const handleAuth = async () => {
    setIsScanning(true);
    setScanMessage('Leyendo datos biométricos...');

    if (NativeBiometric) {
      try {
        const available = await NativeBiometric.isAvailable();
        if (available.isAvailable) {
          const verified = await NativeBiometric.verifyIdentity({
            reason: "Enciende tu monopatín de forma segura",
            title: "Verificación de Huella"
          });
          if (verified) onLoginSuccess(username);
        }
      } catch (err) {
        setScanMessage('Error del sensor físico. Usando bypass.');
        setTimeout(() => onLoginSuccess(username), 1000);
      }
    } else {
      // Entorno de prueba en Navegador Web
      setTimeout(() => {
        setIsScanning(false);
        onLoginSuccess(username);
      }, 1500);
    }
  };

  return (
    <div className="card fade-in">
      <div className="app-logo">
        <span className="logo-icon">🛴</span>
        <h1>SCOOTRON</h1>
        <p className="subtitle">CONTROL CENTRAL DE SEGURIDAD</p>
      </div>

      <div style={styles.formGroup}>
        <label style={styles.label}>Piloto del Monopatín</label>
        <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} style={styles.input} />
      </div>

      <div style={styles.biometricContainer}>
        <p style={{ fontSize: '14px', color: '#94a3b8', marginBottom: '15px' }}>{scanMessage}</p>
        <button onClick={handleAuth} disabled={isScanning} className={`fingerprint-button ${isScanning ? 'scanning' : ''}`} style={styles.fingerprintBtn}>
          <svg viewBox="0 0 24 24" style={styles.fingerprintIcon}><path fill="currentColor" d="M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,4A8,8 0 0,1 20,12C20,13.4 19.64,14.73 19,15.9L17.4,13.2C17.78,12.82 18,12.42 18,12A6,6 0 0,0 12,6A6,6 0 0,0 6,12C6,12.45 6.05,12.9 6.14,13.33L4.17,13.9C4.06,13.28 4,12.65 4,12A8,8 0 0,1 12,4M12,8A4,4 0 0,1 16,12C16,12.84 15.47,13.56 14.74,13.85L15.9,15.82C17.15,14.9 18,13.55 18,12A6,6 0 0,0 12,6C11,6 10.05,6.26 9.22,6.71L10.4,8.73C10.9,8.27 11.42,8 12,8M12,10A2,2 0 0,1 14,12C14,12.44 13.8,12.84 13.5,13.1L15.3,16.22C15.75,15.04 16,13.63 16,12A4,4 0 0,0 12,8C10.74,8 9.61,8.58 8.87,9.5L10.3,12C10.6,10.8 11.2,10 12,10M12,12A2,2 0 0,0 10,14C10,14.54 10.2,15 10.5,15.4L13.8,21.13C12.35,21.7 10.74,22 9,22C5.5,22 2.5,19 2,15.5L3.95,14.9C4.33,17.2 6.5,19 9,19C10.05,19 11.04,18.7 11.88,18.17L10,14.9C9.1,14.9 8.24,14.45 7.7,13.7L5.85,14.15C6.7,15.85 8.22,17 10,17C10.25,17 10.5,17 10.75,16.94L7.85,12C8.35,11.2 9.1,10.5 10,10.15L12,13.5A1,1 0 0,1 11,15A1,1 0 0,1 10,14H8A3,3 0 0,0 11,17A3,3 0 0,0 14,14A3,3 0 0,0 12,12M14,12V14C14,14.54 13.8,15 13.5,15.4L16.5,20.6C18.6,18.7 20,16 20,13A8,8 0 0,0 12,5C10.35,5 8.83,5.5 7.55,6.37L8.75,8.45C9.67,7.85 10.8,7.5 12,7.5A6.5,6.5 0 0,1 18.5,14C18.5,16.2 17.5,18.15 16,19.5L14,16.1C14.6,15.6 15,14.85 15,14V12H14Z" /></svg>
        </button>
      </div>
    </div>
  );
}

// ==========================================
// VISTA: TABLERO CENTRAL CON MAPA INTERACTIVO
// ==========================================
function DashboardView({ 
  currentUser, currentSpeed, batteryLevel, maxSpeed, antiTheftMode, 
  setAntiTheftMode, sensorBraking, onOpenParental, onLogout 
}) {
  const isLimiting = currentSpeed >= maxSpeed;
  const cdmxPosition = [21.94228126793936, -102.24780792052795]; // Coordenada base de prueba

  return (
    <div className="card dashboard fade-in" style={{ maxWidth: '500px' }}>
      <div style={styles.headerRow}>
        <div>
          <span style={styles.userGreeting}>Hola, {currentUser}</span>
          <div style={{ fontSize: '12px', color: '#10b981', marginTop: '4px' }}><span className="pulse-dot"></span> Telemetría Activa</div>
        </div>
        <button onClick={onLogout} className="btn-logout">Apagar</button>
      </div>

      {isLimiting && sensorBraking && (
        <div style={styles.warningBanner} className="warning-slide">
          🛡️ FRENADO PREVENTIVO: Sensores regulando la potencia a {maxSpeed} km/h para mitigar riesgos de impacto.
        </div>
      )}

      {/* Velocímetro */}
      <div style={styles.speedometerContainer}>
        <div style={{ ...styles.speedArc, borderColor: isLimiting ? '#ef4444' : '#10b981' }}>
          <span style={styles.speedValue}>{currentSpeed}</span>
          <span style={styles.speedUnit}>KM/H</span>
        </div>
      </div>

      {/* Indicadores rápidos */}
      <div style={styles.dashGrid}>
        <div style={styles.dashItem}>
          <span style={{ fontSize: '24px' }}>🔋</span>
          <div>
            <div style={styles.dashLabel}>Batería</div>
            <div style={{ ...styles.dashValue, color: batteryLevel < 20 ? '#ef4444' : '#10b981' }}>{batteryLevel}%</div>
          </div>
        </div>
        <div style={styles.dashItem}>
          <span style={{ fontSize: '24px' }}>🛡️</span>
          <div>
            <div style={styles.dashLabel}>Límite Parental</div>
            <div style={styles.dashValue}>{maxSpeed} km/h</div>
          </div>
        </div>
      </div>

      {/* MAPA REAL DE LEAFLET */}
      <div style={{ height: '180px', width: '100%', borderRadius: '16px', overflow: 'hidden', marginBottom: '20px', zIndex: 1 }}>
        <MapContainer center={cdmxPosition} zoom={15} style={{ height: '100%', width: '100%' }} zoomControl={false}>
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <Marker position={cdmxPosition} icon={scooterIcon}>
            <Popup>🛴 Tu Monopatín está aquí.</Popup>
          </Marker>
        </MapContainer>
      </div>

      {/* Controles del Sistema */}
      <div style={styles.securityGrid}>
        <button onClick={() => setAntiTheftMode(!antiTheftMode)} className={`btn-security ${antiTheftMode ? 'active-alert' : ''}`} style={styles.securityBtn}>
          {antiTheftMode ? '🚨 Alarma Inmovilizadora' : '🔒 Bloqueo Antirobo'}
        </button>
        <button onClick={onOpenParental} style={{ ...styles.securityBtn, backgroundColor: '#4f46e5', color: 'white' }}>⚙️ Modo Padres</button>
      </div>
    </div>
  );
}

// ==========================================
// VISTA: PANEL DE PRIVACIDAD / PADRES
// ==========================================
function ParentalControlView({ maxSpeed, setMaxSpeed, parentPin, setParentPin, sensorBraking, setSensorBraking, onBack }) {
  const [pinInput, setPinInput] = useState('');
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [pinError, setPinError] = useState(false);

  const handleVerify = (e) => {
    e.preventDefault();
    if (pinInput === parentPin) {
      setIsUnlocked(true);
      setPinError(false);
    } else {
      setPinError(true);
      setPinInput('');
    }
  };

  if (!isUnlocked) {
    return (
      <div className="card fade-in">
        <h2>🔒 Código de Acceso</h2>
        <p style={{ color: '#94a3b8', fontSize: '14px', marginBottom: '20px' }}>Ingresa el PIN de seguridad para alterar la velocidad máxima del vehículo.</p>
        <form onSubmit={handleVerify}>
          <input type="password" maxLength={4} value={pinInput} onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))} style={{ ...styles.input, width: '120px', fontSize: '24px', letterSpacing: '6px', textAlign: 'center', marginBottom: '15px' }} placeholder="••••" />
          {pinError && <p style={{ color: '#ef4444', fontSize: '13px' }}>PIN Incorrecto.</p>}
          <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '10px' }}>Validar Acceso</button>
        </form>
        <button onClick={onBack} style={{ background: 'none', border: 'none', color: '#6366f1', marginTop: '15px', cursor: 'pointer', textDecoration: 'underline' }}>Volver al Dashboard</button>
      </div>
    );
  }

  return (
    <div className="card fade-in">
      <h2>⚙️ Control Parental Activo</h2>
      
      <div style={styles.parentalCard}>
        <div style={styles.flexBetween}>
          <strong>Restringir Velocidad</strong>
          <span style={styles.speedBadge}>{maxSpeed} km/h</span>
        </div>
        <input type="range" min="10" max="30" value={maxSpeed} onChange={(e) => setMaxSpeed(Number(e.target.value))} style={styles.slider} />
      </div>

      <div style={styles.parentalCard}>
        <div style={styles.flexBetween}>
          <strong>Sensores Anti-Impacto</strong>
          <input type="checkbox" checked={sensorBraking} onChange={(e) => setSensorBraking(e.target.checked)} style={styles.checkbox} />
        </div>
        <p style={{ fontSize: '12px', color: '#64748b', marginTop: '6px', textAlign: 'left' }}>El radar activará los frenos de motor si detecta proximidad de riesgo en ruta.</p>
      </div>

      <button onClick={onBack} className="btn-primary" style={{ width: '100%', marginTop: '10px' }}>Aplicar Cambios</button>
    </div>
  );
}

// Styles & CSS Global se mantienen limpios e integrados
const styles = {
  appWrapper: { width: '100vw', minHeight: '100vh', background: '#020617', display: 'flex', justifyContent: 'center', alignItems: 'center', fontFamily: 'sans-serif', padding: '20px', boxSizing: 'border-box' },
  formGroup: { width: '100%', marginBottom: '15px', textAlign: 'left' },
  label: { color: '#94a3b8', fontSize: '13px', display: 'block', marginBottom: '6px' },
  input: { width: '100%', padding: '12px', borderRadius: '10px', background: '#1e293b', border: '1px solid #334155', color: '#fff', boxSizing: 'border-box', outline: 'none' },
  biometricContainer: { margin: '20px 0', display: 'flex', flexDirection: 'column', alignItems: 'center' },
  fingerprintBtn: { width: '80px', height: '80px', borderRadius: '50%', border: 'none', background: '#1e293b', color: '#10b981', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignIElements: 'center', alignItems: 'center' },
  fingerprintIcon: { width: '45px', height: '45px' },
  headerRow: { display: 'flex', justifyContent: 'space-between', width: '100%', marginBottom: '20px', textAlign: 'left' },
  userGreeting: { color: '#fff', fontSize: '18px', fontWeight: 'bold' },
  warningBanner: { background: 'rgba(239, 68, 68, 0.15)', border: '1px solid #ef4444', color: '#fca5a5', padding: '10px', borderRadius: '10px', fontSize: '12px', marginBottom: '15px', textAlign: 'left' },
  speedometerContainer: { display: 'flex', justifyContent: 'center', marginBottom: '20px' },
  speedArc: { width: '140px', height: '140px', borderRadius: '50%', border: '6px solid', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' },
  speedValue: { fontSize: '44px', fontWeight: 'bold', color: '#fff' },
  speedUnit: { fontSize: '11px', color: '#64748b' },
  dashGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '15px', width: '100%' },
  dashItem: { background: '#1e293b', padding: '12px', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '8px', textAlign: 'left' },
  dashLabel: { fontSize: '10px', color: '#64748b', textTransform: 'uppercase' },
  dashValue: { color: '#fff', fontWeight: 'bold', fontSize: '16px' },
  securityGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', width: '100%' },
  securityBtn: { padding: '12px', borderRadius: '10px', border: 'none', fontWeight: 'bold', cursor: 'pointer', fontSize: '13px' },
  parentalCard: { background: '#1e293b', padding: '15px', borderRadius: '12px', marginBottom: '12px', width: '100%', boxSizing: 'border-box' },
  flexBetween: { display: 'flex', justifyContent: 'space-between', color: '#fff', alignItems: 'center' },
  speedBadge: { background: '#4f46e5', padding: '3px 8px', borderRadius: '10px', fontSize: '12px' },
  slider: { width: '100%', marginTop: '10px' },
  checkbox: { width: '20px', height: '20px' }
};

const globalCSS = `
  .card { background: #0b0f19; border: 1px solid #1e293b; padding: 25px; borderRadius: 20px; width: 100%; max-width: 400px; box-shadow: 0 20px 40px rgba(0,0,0,0.5); text-align: center; box-sizing: border-box; }
  .card h1 { color: #fff; margin: 5px 0; font-size: 26px; }
  .subtitle { color: #64748b; font-size: 10px; letter-spacing: 2px; }
  .fingerprint-button.scanning { animation: scanEffect 1s infinite alternate; color: #38bdf8; }
  @keyframes scanEffect { from { transform: scale(1); } to { transform: scale(1.08); } }
  .pulse-dot { width: 6px; height: 6px; background: #10b981; border-radius: 50%; display: inline-block; animation: pulse 1s infinite; }
  @keyframes pulse { 0%, 100% { opacity: 0.4; } 50% { opacity: 1; } }
  .btn-logout { background: transparent; border: 1px solid #ef4444; color: #ef4444; padding: 6px 12px; border-radius: 8px; cursor: pointer; }
  .btn-primary { background: #4f46e5; color: #fff; border: none; padding: 12px; border-radius: 10px; cursor: pointer; font-weight: bold; }
  .btn-security { background: #1e293b; color: #cbd5e1; border: 1px solid #334155; }
  .btn-security.active-alert { background: rgba(239, 68, 68, 0.2); border: 1px solid #ef4444; color: #ef4444; }
  .fade-in { animation: fadeIn 0.3s ease-out; }
  @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
`;