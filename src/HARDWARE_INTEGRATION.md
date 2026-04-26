# SmartWatts Hardware Integration Guide

## Overview
This document describes how to integrate your ESP32 or other hardware prototypes with the SmartWatts backend API for real-time energy monitoring.

## Backend API Endpoints

### Base URL
```
https://[YOUR_PROJECT_ID].supabase.co/functions/v1/make-server-1c65033e
```

### Authentication
Most endpoints require Bearer token authentication. Hardware endpoints (marked with 🔓) do not require authentication for data submission.

## Hardware Data Collection Endpoints

### 1. Submit Appliance Reading 🔓
**Endpoint:** `POST /readings/appliance`

Submit real-time sensor data for a specific appliance.

**Request Body:**
```json
{
  "appliance_id": "uuid-of-appliance",
  "user_id": "uuid-of-user",
  "voltage": 220.5,
  "current": 4.52,
  "power": 996.66,
  "energy": 0.9967
}
```

**Data Requirements:**
- `voltage` (float): Measured voltage in Volts (V)
- `current` (float): Measured current in Amperes (A)
- `power` (float): Calculated or measured power in Watts (W)
- `energy` (float): Energy consumed in kilowatt-hours (kWh)

**Example ESP32 Code:**
```cpp
#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>

const char* apiUrl = "https://[PROJECT_ID].supabase.co/functions/v1/make-server-1c65033e/readings/appliance";
const char* applianceId = "your-appliance-uuid";
const char* userId = "your-user-uuid";

void submitReading(float voltage, float current, float power, float energy) {
  HTTPClient http;
  http.begin(apiUrl);
  http.addHeader("Content-Type", "application/json");
  
  StaticJsonDocument<256> doc;
  doc["appliance_id"] = applianceId;
  doc["user_id"] = userId;
  doc["voltage"] = voltage;
  doc["current"] = current;
  doc["power"] = power;
  doc["energy"] = energy;
  
  String requestBody;
  serializeJson(doc, requestBody);
  
  int httpResponseCode = http.POST(requestBody);
  
  if (httpResponseCode > 0) {
    Serial.printf("Reading submitted: %d\n", httpResponseCode);
  } else {
    Serial.printf("Error: %s\n", http.errorToString(httpResponseCode).c_str());
  }
  
  http.end();
}
```

### 2. Submit Mainline Reading 🔓
**Endpoint:** `POST /readings/mainline`

Submit real-time sensor data for the main household power line.

**Request Body:**
```json
{
  "user_id": "uuid-of-user",
  "voltage": 220.5,
  "current": 12.34,
  "power": 2721.87,
  "energy": 2.7219
}
```

### 3. Update Battery Status 🔓
**Endpoint:** `POST /battery/status`

Submit battery level for the monitoring device.

**Request Body:**
```json
{
  "level": 85
}
```

**Response:**
```json
{
  "status": {
    "id": "timestamp",
    "level": 85,
    "timestamp": "2025-11-11T12:00:00.000Z"
  }
}
```

## Data Integrity Requirements

### Voltage Measurement
- **Expected Range:** 200V - 240V (Philippines standard: 220V ± 10%)
- **Accuracy:** ±2V recommended
- **Sampling Rate:** Minimum 1 reading per second for real-time monitoring

### Current Measurement
- **Expected Range:** 0A - 50A (depending on appliance)
- **Accuracy:** ±0.1A recommended
- **Sensor:** ACS712 or similar Hall-effect current sensor

### Power Calculation
```
Power (W) = Voltage (V) × Current (A) × Power Factor
```
For resistive loads, Power Factor ≈ 1.0

### Energy Calculation
```
Energy (kWh) = Power (W) × Time (hours) / 1000
```

### Recommended Hardware Components

1. **ESP32 DevKit** - Main microcontroller
2. **PZEM-004T** - AC voltage and current sensor module
3. **ACS712** - Alternative current sensor (5A, 20A, or 30A variants)
4. **ZMPT101B** - AC voltage sensor module
5. **Relay Module** - For appliance control (5V/10A or similar)
6. **INA219** - Power monitoring sensor (for low-power DC applications)

## Automatic Threshold Detection

The backend automatically checks power thresholds:

1. When a reading exceeds the appliance's threshold
2. If `auto_cutoff` is enabled for that appliance
3. The relay is automatically switched OFF
4. A cutoff log entry is created
5. An alert is sent to the user

**No additional API call needed from hardware** - the backend handles this automatically.

## Relay Control

### Get Appliance Status
**Endpoint:** `GET /appliances` (Requires Auth)

Retrieve all appliances and their relay status.

### Toggle Relay
**Endpoint:** `POST /relay/:applianceId/toggle` (Requires Auth)

The hardware should periodically poll this endpoint or implement WebSocket connection to receive relay control commands.

## Data Transmission Best Practices

1. **Frequency:** Send readings every 5-10 seconds for real-time monitoring
2. **Buffering:** If WiFi is disconnected, buffer readings and send when reconnected
3. **Error Handling:** Implement exponential backoff for failed requests
4. **Data Validation:** Validate sensor readings before transmission
5. **Timestamps:** Let the backend handle timestamps (server-side)

## Example Arduino/ESP32 Implementation

```cpp
#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>
#include <PZEM004Tv30.h>

// WiFi credentials
const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";

// API Configuration
const char* apiBaseUrl = "https://[PROJECT_ID].supabase.co/functions/v1/make-server-1c65033e";
const char* userId = "your-user-uuid";
const char* applianceId = "your-appliance-uuid";

// Initialize PZEM sensor
PZEM004Tv30 pzem(Serial2);

void setup() {
  Serial.begin(115200);
  
  // Connect to WiFi
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\nWiFi connected");
}

void loop() {
  // Read sensor data
  float voltage = pzem.voltage();
  float current = pzem.current();
  float power = pzem.power();
  float energy = pzem.energy();
  
  // Validate readings
  if (!isnan(voltage) && !isnan(current)) {
    submitApplianceReading(voltage, current, power, energy);
  }
  
  // Wait before next reading
  delay(5000); // 5 seconds
}

void submitApplianceReading(float v, float i, float p, float e) {
  HTTPClient http;
  String url = String(apiBaseUrl) + "/readings/appliance";
  
  http.begin(url);
  http.addHeader("Content-Type", "application/json");
  
  StaticJsonDocument<256> doc;
  doc["appliance_id"] = applianceId;
  doc["user_id"] = userId;
  doc["voltage"] = v;
  doc["current"] = i;
  doc["power"] = p;
  doc["energy"] = e;
  
  String requestBody;
  serializeJson(doc, requestBody);
  
  int httpCode = http.POST(requestBody);
  
  if (httpCode == 200) {
    Serial.println("✓ Reading submitted successfully");
  } else {
    Serial.printf("✗ HTTP Error: %d\n", httpCode);
  }
  
  http.end();
}
```

## Testing Without Hardware

Use the built-in demo data generator:

```typescript
import { generateDemoReadings, createDemoAppliances } from './utils/demoData';

// Create demo appliances
await createDemoAppliances();

// Generate 24 hours of demo readings
await generateDemoReadings();
```

## Troubleshooting

### Issue: "Unauthorized" errors
- Check that you're using the correct endpoint (some require auth, some don't)
- For hardware endpoints, ensure you're not sending an Authorization header

### Issue: Readings not appearing
- Verify `user_id` and `appliance_id` are correct UUIDs
- Check that appliance exists in the database
- Verify network connectivity

### Issue: Auto-cutoff not working
- Ensure `auto_cutoff` is enabled for the appliance
- Verify threshold is correctly set
- Check that power reading exceeds threshold

## Support

For hardware integration questions, refer to:
- Backend API: `/supabase/functions/server/routes.tsx`
- KV Store: `/supabase/functions/server/kv_store.tsx`
- Meralco Calculations: `/supabase/functions/server/meralco.tsx`
