# Mobile Access Setup

## Accessing the PenTest Tool from Mobile Device

### Step 1: Find Your PC's IP Address
- **Windows**: Open Command Prompt and run `ipconfig`
- **macOS/Linux**: Open Terminal and run `ifconfig` or `ip addr show`
- Look for your network adapter's IP address (usually starts with 192.168.x.x or 10.x.x.x)

### Step 2: Start the Application
1. Run the WebSocket server: `npm run websocket`
2. Run the Next.js dev server: `npm run dev`

### Step 3: Access from Mobile
1. Connect your mobile device to the same network (WiFi or mobile hotspot)
2. Open your mobile browser
3. Navigate to: `http://[YOUR_PC_IP]:3000`
   - Example: `http://192.168.1.100:3000`

### Troubleshooting
- Ensure Windows Firewall allows connections on ports 3000 and 8080
- Make sure both devices are on the same network
- Check that your router doesn't block inter-device communication

### Security Note
This configuration allows network access to your penetration testing tool. Only use on trusted networks.
