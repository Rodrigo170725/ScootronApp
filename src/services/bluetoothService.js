import { BleClient } from '@capacitor-community/bluetooth-le';

// UUIDs típicos que configuraremos en tu Arduino/ESP32 más adelante
const SCOOTER_SERVICE_UUID = 'ec00'; 
const SPEED_CHARACTERISTIC_UUID = 'ec01';
const BATTERY_CHARACTERISTIC_UUID = 'ec02';

export const ScooterBluetooth = {
  // Inicializa el módulo en el teléfono
  async inicializar() {
    try {
      await BleClient.initialize();
      console.log('Bluetooth BLE Inicializado con éxito');
    } catch (e) {
      console.warn('Bluetooth no soportado en entorno Web/Navegador. Activando telemetría simulada.');
    }
  },

  // Escanea y conecta al monopatín
  async conectarDispositivo(onSpeedUpdate, onBatteryUpdate) {
    try {
      // Buscará específicamente tu dispositivo con el nombre configurado
      const device = await BleClient.requestDevice({
        namePrefix: 'SCOOTRON',
        services: [SCOOTER_SERVICE_UUID]
      });

      await BleClient.connect(device.deviceId, () => {
        console.log('¡Monopatín Desconectado repentinamente!');
      });

      console.log('Conectado exitosamente a:', device.name);

      // Escuchar la velocidad del monopatín en tiempo real (Notificaciones BLE)
      await BleClient.startNotifications(
        device.deviceId,
        SCOOTER_SERVICE_UUID,
        SPEED_CHARACTERISTIC_UUID,
        (value) => {
          // El monopatín envía bytes, los convertimos a número
          const speed = value.getUint8(0); 
          onSpeedUpdate(speed);
        }
      );

      // Escuchar el nivel de batería en tiempo real
      await BleClient.startNotifications(
        device.deviceId,
        SCOOTER_SERVICE_UUID,
        BATTERY_CHARACTERISTIC_UUID,
        (value) => {
          const battery = value.getUint8(0);
          onBatteryUpdate(battery);
        }
      );

      return true;
    } catch (error) {
      console.error('Error de conexión BLE:', error);
      return false; // Retorna falso si estamos en web para usar el simulador
    }
  }
};