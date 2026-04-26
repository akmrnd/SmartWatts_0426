# SmartWatts Energy Monitoring System

> A comprehensive energy monitoring and management system for Filipino households, featuring real-time monitoring, smart analytics, and automated control - aligned with Meralco rates and billing structure.

![SmartWatts](https://images.unsplash.com/photo-1655976796910-b239b1a1a41c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzbWFydCUyMGhvbWUlMjBlbmVyZ3l8ZW58MXx8fHwxNzYyMTY0OTM3fDA&ixlib=rb-4.1.0&q=80&w=1080)

## 🌟 Features

### Monitoring and Data Collection
- ✅ **Real-time monitoring** of voltage, current, power (W), and energy (kWh)
- ✅ **Plug-level monitoring** for appliance-specific tracking
- ✅ **Mainline monitoring** for entire household consumption
- ✅ **Historical data logging** with time-series storage
- ✅ **Battery status monitoring** with LED indicator support

### Control and Automation
- ✅ **Automatic cut-off** when power threshold is met (user-configurable)
- ✅ **User-defined thresholds** for appliances and household
- ✅ **Remote relay control** via dashboard (turn on/off from anywhere)
- ✅ **Smart scheduling** capabilities

### Analytics and Visualization
- ✅ **Bill projection** based on actual usage and Meralco rates
- ✅ **Interactive graphs** showing daily, weekly, and monthly trends
- ✅ **Comprehensive dashboard** with real-time power metrics
- ✅ **Budget tracking** with percentage indicators
- ✅ **Cost analysis** per appliance and total household

### User Alerts and Notifications
- ✅ **Threshold exceeded alerts** with automatic actions
- ✅ **Low battery warnings** (< 20%) reflected in LED and software
- ✅ **Abnormal consumption pattern** detection
- ✅ **Cut-off logs** with timestamp and detailed reasons
- ✅ **Real-time notification system**

### Billing Awareness (Philippines - Meralco)
- ✅ **Accurate rate breakdown** (Generation, Transmission, Distribution, etc.)
- ✅ **Customizable kWh rate** based on user's location and plan
- ✅ **Default rate**: ₱9.00/kWh (Metro Manila average)
- ✅ **Monthly budget tracking** with overspend alerts
- ✅ **Money-saving tips** and recommendations

---

## 🏗️ Architecture

### Frontend
- **Framework**: React with TypeScript
- **Styling**: Tailwind CSS v4
- **UI Components**: shadcn/ui
- **Charts**: Recharts
- **Icons**: Lucide React

### Backend
- **Runtime**: Deno (Supabase Edge Functions)
- **Framework**: Hono
- **Database**: Supabase KV Store
- **Auth**: Supabase Auth

### Hardware Integration
- **Protocol**: HTTP/REST API
- **Format**: JSON
- **Connection**: WiFi (ESP32/Arduino)
- **Sensors**: Current sensors, Voltage sensors
- **Control**: Relay modules

---

## 📁 Project Structure

```
/
├── App.tsx                          # Main application entry
├── components/
│   ├── AuthScreen.tsx               # Login/Signup
│   ├── OnboardingScreen.tsx         # First-time setup & tour
│   ├── DashboardScreen.tsx          # Main dashboard
│   ├── MonitoringScreen.tsx         # Real-time monitoring
│   ├── AppliancesScreen.tsx         # Appliance management
│   ├── AnalyticsScreen.tsx          # Charts & analytics
│   ├── AlertsScreen.tsx             # Notifications & logs
│   ├── SettingsScreen.tsx           # Settings, FAQ, Contact, About
│   └── ui/                          # shadcn/ui components
├── supabase/functions/server/
│   ├── index.tsx                    # Main server
│   ├── routes.tsx                   # API routes
│   ├── meralco.tsx                  # Philippine electricity rates
│   └── kv_store.tsx                 # Database utilities (protected)
├── utils/
│   ├── api.tsx                      # API client functions
│   └── supabase/                    # Supabase configuration
├── INTEGRATION_GUIDE.md             # Hardware integration guide
└── README.md                        # This file
```

---

## 🚀 Getting Started

### For Users (Web App)

1. **Sign Up / Login**
   - Create an account or sign in
   - Verify your email (auto-confirmed in prototype)

2. **Onboarding Setup**
   - Set your Meralco kWh rate (check your bill)
   - Set your monthly budget
   - Take the quick tour (optional)

3. **Add Appliances**
   - Go to Appliances screen
   - Add each device you want to monitor
   - Set power thresholds and auto cut-off preferences
   - Assign GPIO pins for relay control

4. **Start Monitoring**
   - View real-time data on Dashboard
   - Monitor individual appliances or mainline
   - Check analytics for trends
   - Receive alerts for threshold violations

### For Developers (Hardware Integration)

See [INTEGRATION_GUIDE.md](INTEGRATION_GUIDE.md) for complete hardware setup instructions.

**Quick Start**:
```cpp
// Send mainline reading
POST /readings/mainline
{
  "user_id": "uuid",
  "voltage": 220.5,
  "current": 15.2,
  "power": 3351.6,
  "energy": 1.85
}

// Send appliance reading
POST /readings/appliance
{
  "appliance_id": "uuid",
  "user_id": "uuid",
  "voltage": 220.5,
  "current": 2.3,
  "power": 506.0,
  "energy": 0.125
}

// Update battery status
POST /battery/status
{
  "level": 85
}
```

---

## 📊 Data Models

### User Profile
```typescript
{
  id: string;
  email: string;
  name: string;
  kwh_rate: number;      // ₱ per kWh
  budget: number;        // Monthly budget in ₱
  onboarded: boolean;
  created_at: string;
}
```

### Appliance
```typescript
{
  id: string;
  user_id: string;
  name: string;
  type: string;
  threshold: number;     // Watts
  auto_cutoff: boolean;
  relay_status: 'on' | 'off';
  pin: number;           // GPIO pin
  created_at: string;
}
```

### Reading
```typescript
{
  id: string;
  appliance_id?: string; // Optional for mainline
  user_id: string;
  voltage: number;       // Volts
  current: number;       // Amperes
  power: number;         // Watts
  energy: number;        // kWh
  timestamp: string;
}
```

### Alert
```typescript
{
  id: string;
  user_id: string;
  type: 'threshold_exceeded' | 'low_battery' | 'abnormal_consumption';
  message: string;
  timestamp: string;
  read: boolean;
}
```

### Cut-off Log
```typescript
{
  id: string;
  appliance_id: string;
  appliance_name: string;
  timestamp: string;
  reason: string;
  power_reading: number;
}
```

---

## 🔌 Hardware Requirements

### Components
- ESP32 or Arduino with WiFi
- Current sensors (ACS712 or SCT-013)
- Voltage sensor (ZMPT101B)
- 5V relay modules
- Backup battery with voltage monitoring
- LED indicator
- Enclosure and safety components

### Recommended Setup
```
Mainline (House Entrance)
├── Voltage Sensor → ESP32
└── Current Sensor → ESP32

Per Appliance
├── Current Sensor → ESP32
└── Relay Module → ESP32 → Appliance
```

---

## 💰 Meralco Rate Information

### Default Rate Breakdown (Metro Manila 2024-2025)
| Component | Rate (₱/kWh) |
|-----------|-------------|
| Generation | 4.50 |
| Transmission | 1.20 |
| Distribution | 2.80 |
| Subsidies & Others | 0.30 |
| Taxes & System Loss | 0.20 |
| **TOTAL** | **9.00** |

**Note**: Rates vary by location and month. Users should:
1. Check their latest Meralco bill
2. Update the rate in Settings
3. Monitor for monthly rate changes

---

## 📱 Responsive Design

SmartWatts works seamlessly on:
- 📱 **Mobile phones** (iOS/Android)
- 💻 **Desktop computers**
- 📱 **Tablets**
- 🖥️ **Large displays**

### Mobile Features
- Bottom navigation bar
- Hamburger menu
- Touch-optimized controls
- Responsive charts

### Desktop Features
- Sidebar navigation
- Multi-column layouts
- Enhanced data tables
- Keyboard shortcuts

---

## 🔐 Security Features

- ✅ Supabase Authentication
- ✅ Row-level security (user data isolation)
- ✅ HTTPS/SSL encryption
- ✅ JWT token-based API access
- ✅ CORS protection
- ⚠️ **Note**: This is a prototype - not production-ready for sensitive data

---

## ⚠️ Safety Warnings

### Electrical Safety
- ⚡ **Only qualified electricians** should perform installation
- ⚡ Never work on live circuits
- ⚡ Use proper insulation and enclosures
- ⚡ Follow local electrical codes (Philippine Electrical Code)
- ⚡ Install circuit breakers and fuses
- ⚡ Test with multimeter before connecting sensors

### Liability
- This is a **prototype/educational project**
- Not certified for commercial use
- User assumes all risk and liability
- Consult licensed professionals for production deployment
- Follow all safety regulations and building codes

---

## 🛠️ Troubleshooting

### Common Issues

**1. No data showing on dashboard**
- Check hardware WiFi connection
- Verify API endpoint configuration
- Check user_id and appliance_id in hardware code
- Review server logs

**2. Relay not responding**
- Verify GPIO pin configuration
- Check relay power supply (usually 5V)
- Test relay manually
- Ensure appliance is added in system

**3. Inaccurate readings**
- Calibrate sensors with known loads
- Check sensor wiring and connections
- Verify voltage divider calculations
- Use moving average for stability

**4. High bill projections**
- Verify kWh rate in Settings
- Check for sensor miscalibration
- Review appliance thresholds
- Examine cut-off logs

---

## 📈 Future Enhancements

- [ ] Mobile app (React Native)
- [ ] Export data to CSV/Excel
- [ ] Email notifications
- [ ] Voice control integration
- [ ] Machine learning for usage prediction
- [ ] Multi-user households
- [ ] Solar panel integration
- [ ] Time-of-use optimization
- [ ] Appliance scheduling
- [ ] Energy efficiency recommendations

---

## 📞 Support

### Contact Information
- 📧 **Support**: support@smartwatts.ph
- 🔧 **Technical**: tech@smartwatts.ph
- 📱 **Emergency**: (For hardware safety issues only)

### Documentation
- [Integration Guide](INTEGRATION_GUIDE.md)
- [FAQ](See Settings → FAQ in app)
- [API Documentation](See INTEGRATION_GUIDE.md)

---

## 🙏 Acknowledgments

- **Meralco** for rate structure information
- **Philippine Electrical Code** for safety guidelines
- **Open-source community** for amazing tools and libraries

---

## 📄 License

This project is provided as-is for educational and prototype purposes.

**For production use**: Obtain proper certifications, licenses, and consult with:
- Licensed electricians
- Legal advisors
- Safety inspectors
- Insurance providers

---

## 🌟 Contributing

This is a prototype project. For production deployment:
1. Conduct thorough safety testing
2. Obtain electrical certifications
3. Implement enterprise-grade security
4. Add comprehensive error handling
5. Set up monitoring and alerting
6. Create disaster recovery plan

---

**Built with ❤️ for Filipino households**

*SmartWatts - Save Energy, Save Money, Save the Planet*
