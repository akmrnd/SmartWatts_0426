# SmartWatts - Hardware Integration Guide

## Overview
SmartWatts is a complete energy monitoring system with separated frontend and backend architecture for easy hardware/software integration.

## Architecture

```
Hardware (Arduino/ESP32) ──> Backend API ──> Database ──> Frontend
```

### Folder Structure
- **Frontend**: `/App.tsx`, `/components/`, `/utils/`
- **Backend**: `/supabase/functions/server/`
- **Database**: Supabase KV Store (key-value database)

---

## API Endpoints for Hardware Integration

Base URL: `https://{projectId}.supabase.co/functions/v1/make-server-1c65033e`

### 1. Send Appliance Reading (POST)
**Endpoint**: `/readings/appliance`

**Request Body**:
```json
{
  "appliance_id": "uuid-of-appliance",
  "user_id": "uuid-of-user",
  "voltage": 220.5,
  "current": 2.3,
  "power": 506.0,
  "energy": 0.125
}
```

**Response**:
```json
{
  "reading": { /* saved reading object */ }
}
```

**Features**:
- Automatically checks if power exceeds threshold
- Triggers auto cut-off if enabled
- Creates alerts and logs

---

### 2. Send Mainline Reading (POST)
**Endpoint**: `/readings/mainline`

**Request Body**:
```json
{
  "user_id": "uuid-of-user",
  "voltage": 220.5,
  "current": 15.2,
  "power": 3351.6,
  "energy": 1.85
}
```

**Response**:
```json
{
  "reading": { /* saved reading object */ }
}
```

---

### 3. Update Battery Status (POST)
**Endpoint**: `/battery/status`

**Request Body**:
```json
{
  "level": 85
}
```

**Features**:
- Creates alert if level < 20%
- Used for LED indicator on hardware

---

### 4. Get Appliance List (GET)
**Endpoint**: `/appliances`

**Headers**: 
```
Authorization: Bearer {user_access_token}
```

**Response**:
```json
{
  "appliances": [
    {
      "id": "uuid",
      "name": "Living Room AC",
      "type": "Air Conditioner",
      "threshold": 1500,
      "auto_cutoff": true,
      "relay_status": "on",
      "pin": 5
    }
  ]
}
```

---

### 5. Control Relay (POST)
**Endpoint**: `/relay/{applianceId}/toggle`

**Headers**: 
```
Authorization: Bearer {user_access_token}
```

**Response**:
```json
{
  "relay_status": "off",
  "appliance": { /* updated appliance */ }
}
```

---

## Hardware Implementation Guide

### Required Components
1. **Microcontroller**: ESP32 or Arduino with WiFi module
2. **Current Sensors**: ACS712 or SCT-013 (for each appliance + mainline)
3. **Voltage Sensor**: ZMPT101B
4. **Relay Modules**: 5V relay modules (one per appliance)
5. **Battery**: For backup power monitoring
6. **LED Indicator**: For low battery warning

### Pin Configuration Example (ESP32)
```cpp
// Current Sensors
#define MAINLINE_CURRENT_PIN 34
#define APPLIANCE_1_CURRENT_PIN 35
#define APPLIANCE_2_CURRENT_PIN 36

// Voltage Sensor
#define VOLTAGE_PIN 39

// Relays
#define RELAY_1_PIN 5
#define RELAY_2_PIN 18
#define RELAY_3_PIN 19

// Battery Monitor
#define BATTERY_PIN 32

// LED Indicator
#define LED_PIN 2
```

### Sample Arduino/ESP32 Code

```cpp
#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>

// WiFi credentials
const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";

// API Configuration
const char* serverUrl = "https://{projectId}.supabase.co/functions/v1/make-server-1c65033e";
const char* userId = "your-user-id";
const char* applianceId = "your-appliance-id";

void setup() {
  Serial.begin(115200);
  
  // Connect to WiFi
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("WiFi connected");
  
  // Setup pins
  pinMode(RELAY_1_PIN, OUTPUT);
  pinMode(LED_PIN, OUTPUT);
}

void loop() {
  // Read sensors
  float voltage = readVoltage();
  float current = readCurrent();
  float power = voltage * current;
  float energy = calculateEnergy(); // Integrate power over time
  
  // Send to API
  sendMainlineReading(voltage, current, power, energy);
  
  // Check battery
  int batteryLevel = readBatteryLevel();
  sendBatteryStatus(batteryLevel);
  
  // Control LED
  if (batteryLevel < 20) {
    digitalWrite(LED_PIN, HIGH);
  } else {
    digitalWrite(LED_PIN, LOW);
  }
  
  delay(3000); // Send every 3 seconds
}

float readVoltage() {
  int sensorValue = analogRead(VOLTAGE_PIN);
  float voltage = (sensorValue / 4095.0) * 3.3 * 100; // Calibrate based on your sensor
  return voltage;
}

float readCurrent() {
  int sensorValue = analogRead(MAINLINE_CURRENT_PIN);
  float current = (sensorValue / 4095.0) * 30.0; // Calibrate based on your sensor
  return current;
}

float calculateEnergy() {
  // Implement energy calculation (integrate power over time)
  // energy_kWh = (power_W * time_hours) / 1000
  return 0.0; // Placeholder
}

int readBatteryLevel() {
  int sensorValue = analogRead(BATTERY_PIN);
  int percentage = map(sensorValue, 0, 4095, 0, 100);
  return percentage;
}

void sendMainlineReading(float voltage, float current, float power, float energy) {
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    http.begin(String(serverUrl) + "/readings/mainline");
    http.addHeader("Content-Type", "application/json");
    
    StaticJsonDocument<200> doc;
    doc["user_id"] = userId;
    doc["voltage"] = voltage;
    doc["current"] = current;
    doc["power"] = power;
    doc["energy"] = energy;
    
    String jsonString;
    serializeJson(doc, jsonString);
    
    int httpCode = http.POST(jsonString);
    
    if (httpCode > 0) {
      Serial.printf("Mainline data sent: %d\n", httpCode);
    } else {
      Serial.printf("Error: %s\n", http.errorToString(httpCode).c_str());
    }
    
    http.end();
  }
}

void sendBatteryStatus(int level) {
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    http.begin(String(serverUrl) + "/battery/status");
    http.addHeader("Content-Type", "application/json");
    
    StaticJsonDocument<100> doc;
    doc["level"] = level;
    
    String jsonString;
    serializeJson(doc, jsonString);
    
    int httpCode = http.POST(jsonString);
    http.end();
  }
}
```

---

## Relay Control from Hardware

Your hardware should periodically check the relay status from the API:

```cpp
void checkRelayStatus() {
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    http.begin(String(serverUrl) + "/appliances");
    http.addHeader("Authorization", "Bearer " + String(accessToken));
    
    int httpCode = http.GET();
    
    if (httpCode == 200) {
      String payload = http.getString();
      DynamicJsonDocument doc(2048);
      deserializeJson(doc, payload);
      
      JsonArray appliances = doc["appliances"];
      for (JsonObject appliance : appliances) {
        String id = appliance["id"];
        String status = appliance["relay_status"];
        int pin = appliance["pin"];
        
        if (status == "on") {
          digitalWrite(pin, HIGH);
        } else {
          digitalWrite(pin, LOW);
        }
      }
    }
    
    http.end();
  }
}
```

---

## Calibration Guide

### Current Sensor (ACS712)
- Sensitivity: 185mV/A (5A), 100mV/A (20A), 66mV/A (30A)
- Zero point: 2.5V (at 0A)
- Formula: `Current = (Vout - 2.5) / Sensitivity`

### Voltage Sensor (ZMPT101B)
- Input: 0-250V AC
- Output: 0-3.3V
- Formula: `Voltage = (Vout * 250) / 3.3`

### Power Calculation
- `Power (W) = Voltage (V) × Current (A) × Power Factor`
- For resistive loads, power factor ≈ 1
- For inductive loads (motors, AC), power factor ≈ 0.7-0.9

### Energy Calculation
- Accumulate power readings over time
- `Energy (kWh) = (Power (W) × Time (hours)) / 1000`

---

## Meralco Rate Configuration

### Default Rates (Metro Manila, 2024-2025)
- Generation: ₱4.50/kWh
- Transmission: ₱1.20/kWh
- Distribution: ₱2.80/kWh
- Subsidies: ₱0.30/kWh
- Taxes: ₱0.20/kWh
- **Total: ₱9.00/kWh**

Users can update their specific rate in the Settings screen.

---

## Testing the Integration

### 1. Test Battery Status
```bash
curl -X POST https://{projectId}.supabase.co/functions/v1/make-server-1c65033e/battery/status \
  -H "Content-Type: application/json" \
  -d '{"level": 75}'
```

### 2. Test Mainline Reading
```bash
curl -X POST https://{projectId}.supabase.co/functions/v1/make-server-1c65033e/readings/mainline \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "your-user-id",
    "voltage": 220,
    "current": 10,
    "power": 2200,
    "energy": 0.5
  }'
```

---

## Troubleshooting

### Hardware not sending data?
1. Check WiFi connection
2. Verify API endpoint URL
3. Check serial monitor for error messages
4. Ensure JSON format is correct

### Relay not responding?
1. Check relay pin configuration
2. Verify relay_status in database
3. Test relay manually with digitalWrite
4. Check power supply to relay module

### Inaccurate readings?
1. Calibrate sensors using known loads
2. Check sensor connections
3. Verify voltage divider calculations
4. Use moving average filter for stability

---

## Safety Warnings

⚠️ **ELECTRICAL SAFETY**
- Only qualified electricians should install current sensors
- Use proper insulation and enclosures
- Never work on live circuits
- Follow local electrical codes
- Use circuit breakers and fuses
- Test all connections before powering on

⚠️ **PROTOTYPE DISCLAIMER**
- This is a prototype system
- Not certified for commercial use
- User assumes all risk
- Consult professionals for production deployment

---

## Support

For questions or issues:
- Email: support@smartwatts.ph
- Technical: tech@smartwatts.ph

---

## License

This is a prototype educational project. Use at your own risk.
