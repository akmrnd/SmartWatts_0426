# SmartWatts - Quick Start Guide

## 🚀 Getting Started (2 Minutes)

### Option 1: Demo Account (Fastest)
1. Open the app
2. Click "Get Started" on the welcome screen
3. Click "Try Demo Account" button
4. Complete the onboarding wizard
5. ✅ You're in! Explore the dashboard with demo data

**Demo Credentials:**
- Email: `demo@smartwatts.ph`
- Password: `Demo1234`

### Option 2: Create Your Own Account
1. Open the app
2. Click "Get Started" on the welcome screen
3. Click "Don't have an account? Sign up"
4. Fill in your details:
   - Full Name (e.g., "Juan Dela Cruz")
   - Email
   - Password (must have 8+ chars, uppercase, lowercase, number)
   - Accept Terms & Conditions
5. Click "Sign Up"
6. Complete the onboarding wizard:
   - Set your Meralco kWh rate (default: ₱9.00)
   - Set your monthly budget (default: ₱3000)
   - Walk through the feature tour
7. ✅ You're in!

---

## 📱 Main Features

### 1. Dashboard
- View real-time total power consumption
- See today's energy usage in kWh
- Check projected monthly bill
- Monitor budget progress

### 2. Monitoring
- Real-time voltage, current, and power readings
- Switch between appliance-level and mainline monitoring
- View historical data (24h, 7d, 30d)
- Interactive charts with hover details

### 3. Appliances
- Add/edit/delete appliances
- Set power thresholds with built-in guide
- Enable auto-cutoff protection
- Toggle appliances ON/OFF remotely
- See real-time status

### 4. Analytics
- Energy consumption trends
- Cost breakdowns
- Usage patterns
- Bill projections

### 5. Alerts
- Threshold exceeded notifications
- Low battery warnings
- Auto-cutoff alerts
- Mark alerts as read

### 6. Settings
- Update profile information
- Adjust Meralco rate
- Set monthly budget
- View system information
- Logout

---

## 🔧 Adding Your First Appliance

1. Go to "Appliances" tab
2. Click "+ Add Appliance"
3. Fill in the form:
   - **Name:** e.g., "Living Room AC"
   - **Type:** Select from dropdown (auto-fills threshold)
   - **Threshold:** Recommended value appears (you can adjust)
   - **Auto Cut-off:** Enable if you want automatic shutdown
4. Click "Add Appliance"
5. ✅ Done! Your appliance is ready to monitor

### 💡 Threshold Guide
When you select an appliance type, helpful info appears:

- **Air Conditioner:** 800-2500W
- **Refrigerator:** 100-300W
- **Television:** 50-200W
- **Washing Machine:** 300-800W
- **Electric Fan:** 50-100W
- **Water Heater:** 1500-4500W
- **Rice Cooker:** 400-1000W
- **Microwave:** 800-1500W
- **Computer:** 50-500W
- **Lighting:** 10-40W

---

## 🔌 Hardware Integration

### For Developers
See [HARDWARE_INTEGRATION.md](./HARDWARE_INTEGRATION.md) for:
- API endpoints and authentication
- ESP32/Arduino example code
- Data requirements and formats
- Sensor recommendations
- Troubleshooting guide

### Quick Hardware Setup
1. Connect your ESP32 with PZEM-004T sensor
2. Get your `user_id` from Settings > Profile
3. Create an appliance and note its `appliance_id`
4. Update your ESP32 code with these IDs
5. Flash the code and start monitoring!

---

## 📊 Understanding Your Data

### Voltage (V)
- Normal: 220V ± 10% (198V - 242V)
- If outside range: Check with Meralco

### Current (A)
- Varies by appliance
- AC: 4-15A typically
- Refrigerator: 1-3A
- TV: 0.5-1A

### Power (W)
- Calculated: Voltage × Current
- Shows real-time consumption
- Compare with appliance specs

### Energy (kWh)
- Cumulative consumption
- Used for billing: kWh × Rate
- Resets monthly

---

## 💰 Meralco Rate Setup (Nov 2025)

### Finding Your Rate
1. Check your latest Meralco bill
2. Look for "Generation Charge" + "Transmission" + "Distribution" + "Taxes"
3. Average Metro Manila rate: ₱9.00 - ₱11.50 per kWh

### Updating Your Rate
1. Go to Settings tab
2. Click "Billing Settings"
3. Update "kWh Rate"
4. Click "Save Changes"

---

## ❓ Troubleshooting

### "Unauthorized" errors
✅ **Fixed!** Make sure you're logged in. Your session now persists across page refreshes.

### No data showing
- If using demo account: Data generates automatically during onboarding
- If using hardware: Check your ESP32 WiFi connection and API endpoint

### Can't log in
- Try the demo account: demo@smartwatts.ph / Demo1234
- Check your password meets requirements
- Clear browser cache and try again

### Appliance won't toggle
- Check your internet connection
- Verify the appliance exists in your account
- Check backend deployment status

---

## 🎯 Best Practices

### 1. Set Realistic Thresholds
- Don't set them too low (frequent false alarms)
- Use the built-in guide as reference
- Adjust based on your appliance's behavior

### 2. Enable Auto-Cutoff Wisely
- ✅ Good for: AC, heaters, non-critical appliances
- ❌ Avoid for: Refrigerator, medical equipment

### 3. Monitor Your Budget
- Update your rate when Meralco rates change
- Set a realistic monthly budget
- Check projections weekly

### 4. Review Alerts
- Check alerts daily
- Investigate unusual patterns
- Mark alerts as read to keep organized

---

## 📞 Support & Resources

### Documentation
- [HARDWARE_INTEGRATION.md](./HARDWARE_INTEGRATION.md) - Hardware setup guide
- [FIXES_APPLIED.md](./FIXES_APPLIED.md) - Recent bug fixes and improvements

### Useful Links
- Meralco Official: https://www.meralco.com.ph
- Check outages: https://www.meralco.com.ph/power-interruptions

### Development
- Frontend: React + Tailwind CSS
- Backend: Supabase Edge Functions (Deno + Hono)
- Database: Supabase KV Store
- Authentication: Supabase Auth

---

## 🔐 Privacy & Security

- Your data is stored securely in Supabase
- End-to-end encryption for all API calls
- Passwords are hashed and never stored in plain text
- Session tokens expire after inactivity
- See Privacy Policy for details (Settings > Legal)

---

## ✨ What's New (Recent Updates)

### Authentication Improvements
- ✅ Sessions now persist across page refreshes
- ✅ Added "Try Demo Account" for instant testing
- ✅ Password visibility toggle

### User Experience
- ✅ Removed confusing GPIO field from UI
- ✅ Added comprehensive threshold guide for Philippine appliances
- ✅ Updated welcome screen messaging
- ✅ Auto-generate demo data for testing

### Developer Experience  
- ✅ Complete hardware integration guide
- ✅ Demo data generator
- ✅ Better error messages
- ✅ ESP32/Arduino code examples

---

## 🚦 Next Steps

After getting started:

1. ✅ Complete onboarding
2. ✅ Explore with demo data
3. 📝 Add your real appliances
4. 🔌 Connect hardware (optional)
5. 📊 Monitor for a week
6. 💡 Adjust thresholds based on actual usage
7. 💰 Start saving on your electricity bill!

---

**Welcome to SmartWatts! Smart electricity monitoring for modern Filipino homes. 🇵🇭⚡**
