/**
 * Service to handle Web Bluetooth Thermal Printer (ESC/POS)
 */

export class PrinterService {
  constructor() {
    this.device = null;
    this.characteristic = null;
    this.NAME_FILTER = ['Xprinter', 'Printer', 'TP']; // Common prefixes
    // Characteristic UUID for typical Bluetooth POS printers
    this.SERVICE_UUID = 0xff00; 
    this.CHAR_UUID = 0xff01;
  }

  async connect() {
    try {
      this.device = await navigator.bluetooth.requestDevice({
        filters: [{ services: [0xff00] }, { services: [0xff01] }, { namePrefix: 'X' }, { namePrefix: 'P' }],
        optionalServices: [0xff00, 0xff01, "000018f0-0000-1000-8000-00805f9b34fb"]
      });

      const server = await this.device.gatt.connect();
      
      // Try to find the correct service and characteristic
      // Many Chinese thermal printers use these common UUIDs
      const services = await server.getPrimaryServices();
      console.log('Services found:', services.map(s => s.uuid));
      
      let targetService;
      for (const s of services) {
        if (s.uuid.includes('ff00') || s.uuid.includes('18f0') || s.uuid.includes('ae01')) {
          targetService = s;
          break;
        }
      }

      if (!targetService) targetService = services[0];
      
      const characteristics = await targetService.getCharacteristics();
      console.log('Chars found:', characteristics.map(c => c.uuid));
      
      for (const c of characteristics) {
        if (c.properties.write || c.properties.writeWithoutResponse) {
          this.characteristic = c;
          break;
        }
      }

      if (!this.characteristic) throw new Error('No writeable characteristic found');

      return this.device.name;
    } catch (error) {
      console.error('Bluetooth connection failed:', error);
      throw error;
    }
  }

  async print(data) {
    if (!this.characteristic) throw new Error('Printer not connected');

    // Split data into chunks of 20 bytes (BLE limit for some devices)
    const chunkSize = 20;
    for (let i = 0; i < data.length; i += chunkSize) {
      const chunk = data.slice(i, i + chunkSize);
      await this.characteristic.writeValue(chunk);
    }
  }

  disconnect() {
    if (this.device && this.device.gatt.connected) {
      this.device.gatt.disconnect();
    }
    this.device = null;
    this.characteristic = null;
  }
}

/**
 * Encoder for ESC/POS commands
 */
export class ESCPOSEncoder {
  constructor() {
    this.buffer = [];
    this.ESC = 0x1B;
    this.GS = 0x1D;
  }

  initialize() {
    this.buffer.push(this.ESC, 0x40); // Initialize
    return this;
  }

  alignCenter() {
    this.buffer.push(this.ESC, 0x61, 0x01);
    return this;
  }

  alignLeft() {
    this.buffer.push(this.ESC, 0x61, 0x00);
    return this;
  }

  bold(on = true) {
    this.buffer.push(this.ESC, 0x45, on ? 0x01 : 0x00);
    return this;
  }

  lineFeed(n = 1) {
    for (let i = 0; i < n; i++) this.buffer.push(0x0A);
    return this;
  }

  text(str) {
    // Replace Azerbaijani characters for standard thermal printer code pages (mostly CP857/Turkish)
    // If the printer doesn't support them, we fallback to English letters
    const azMap = {
      'ə': 'e', 'Ə': 'E',
      'ı': 'i', 'I': 'I',
      'ğ': 'g', 'Ğ': 'G',
      'ü': 'u', 'Ü': 'U',
      'ö': 'o', 'Ö': 'O',
      'ç': 'c', 'Ç': 'C',
      'ş': 's', 'Ş': 'S'
    };
    
    const cleaned = str.split('').map(char => azMap[char] || char).join('');
    
    for (let i = 0; i < cleaned.length; i++) {
        this.buffer.push(cleaned.charCodeAt(i));
    }
    return this;
  }

  cut() {
    this.buffer.push(this.GS, 0x56, 0x42, 0x00);
    return this;
  }

  encode() {
    return new Uint8Array(this.buffer);
  }
}
