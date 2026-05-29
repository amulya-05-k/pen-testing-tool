# AutoPenTest - Automated Penetration Testing Tool

A comprehensive ML-based automated penetration testing and vulnerability assessment tool with real-time scanning capabilities.

## Features

- **IP Address Management**: Add, manage, and organize target IP addresses
- **Nmap Integration**: Automated port scanning and service detection
- **ML-Based Vulnerability Detection**: AI-powered vulnerability analysis
- **Real-time Updates**: WebSocket-based live status updates
- **Security Reports**: Generate, preview, and share detailed security reports
- **Professional Dashboard**: Dark-themed cybersecurity interface

## Prerequisites

Before running this application, ensure you have:

1. **Node.js** (v18 or higher)
2. **Nmap** installed on your system:
   - Windows: Download from [nmap.org](https://nmap.org/download.html)
   - macOS: `brew install nmap`
   - Linux: `sudo apt-get install nmap`

## Installation & Setup

1. **Extract the ZIP file** to your desired directory
2. **Open in VS Code** and navigate to the project folder
3. **Install dependencies**:
   \`\`\`bash
   npm install
   \`\`\`

## Running the Application

1. **Start the WebSocket server** (in one terminal):
   \`\`\`bash
   npm run websocket
   \`\`\`

2. **Start the Next.js development server** (in another terminal):
   \`\`\`bash
   npm run dev
   \`\`\`

3. **Open your browser** and navigate to `http://localhost:3000`

## Usage

1. **Add Target IPs**: Use the IP Manager to add target IP addresses
2. **Run Scans**: Click "Start Scan" to begin vulnerability assessment
3. **View Results**: Monitor real-time scan progress and results
4. **Generate Reports**: Create detailed security reports with findings
5. **Share Results**: Use preview and share options for reports

## Important Notes

- **Permissions**: Run VS Code as administrator (Windows) or with sudo privileges (Linux/macOS) for network scanning
- **Network Access**: Ensure firewall allows nmap and WebSocket connections
- **Legal Use**: Only scan networks and systems you own or have explicit permission to test

## Project Structure

\`\`\`
├── app/                    # Next.js app directory
├── components/            # React components
├── lib/                   # Utility libraries
├── scripts/              # Server scripts
└── api/                  # API routes
\`\`\`

## Support

This tool is designed for educational and authorized security testing purposes only. Use responsibly and in compliance with applicable laws and regulations.
