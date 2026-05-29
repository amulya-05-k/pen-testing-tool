// WebSocket Server for real-time communication
// This would run as a separate Node.js process in production

const WebSocket = require("ws")
const http = require("http")

class PenTestWebSocketServer {
  constructor(port = 8080) {
    this.port = port
    this.clients = new Map()
    this.activeScans = new Map()
    this.server = null
    this.wss = null
  }

  start() {
    // Create HTTP server
    this.server = http.createServer()

    // Create WebSocket server
    this.wss = new WebSocket.Server({ server: this.server })

    this.wss.on("connection", (ws, req) => {
      const clientId = this.generateClientId()
      this.clients.set(clientId, ws)

      console.log(`Client ${clientId} connected`)

      // Send welcome message
      this.sendToClient(clientId, {
        type: "welcome",
        data: {
          clientId,
          serverVersion: "2.1.0",
          capabilities: ["scanning", "analysis", "reporting"],
        },
      })

      // Handle messages from client
      ws.on("message", (message) => {
        try {
          const data = JSON.parse(message.toString())
          this.handleClientMessage(clientId, data)
        } catch (error) {
          console.error("Invalid message from client:", error)
        }
      })

      // Handle client disconnect
      ws.on("close", () => {
        console.log(`Client ${clientId} disconnected`)
        this.clients.delete(clientId)

        // Stop any active scans for this client
        for (const [scanId, scan] of this.activeScans) {
          if (scan.clientId === clientId) {
            this.stopScan(scanId)
          }
        }
      })

      // Handle errors
      ws.on("error", (error) => {
        console.error(`WebSocket error for client ${clientId}:`, error)
      })
    })

    // Start server
    this.server.listen(this.port, "0.0.0.0", () => {
      console.log(`PenTest WebSocket Server running on all interfaces at port ${this.port}`)
      console.log(`Access from mobile: http://[YOUR_PC_IP]:${this.port}`)
    })

    // Start heartbeat
    this.startHeartbeat()
  }

  generateClientId() {
    return `client-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  }

  sendToClient(clientId, message) {
    const client = this.clients.get(clientId)
    if (client && client.readyState === WebSocket.OPEN) {
      client.send(
        JSON.stringify({
          ...message,
          timestamp: new Date().toISOString(),
        }),
      )
    }
  }

  broadcast(message) {
    for (const [clientId] of this.clients) {
      this.sendToClient(clientId, message)
    }
  }

  handleClientMessage(clientId, message) {
    console.log(`Message from ${clientId}:`, message.type)

    switch (message.type) {
      case "scan_start":
        this.startScan(clientId, message)
        break
      case "scan_stop":
        this.stopScan(message.sessionId)
        break
      case "ping":
        this.sendToClient(clientId, { type: "pong", data: message.data })
        break
      default:
        console.log("Unknown message type:", message.type)
    }
  }

  startScan(clientId, message) {
    const scanId = message.sessionId || `scan-${Date.now()}`

    // Store scan info
    this.activeScans.set(scanId, {
      clientId,
      target: message.data.target,
      scanType: message.data.scanType,
      startTime: new Date(),
      progress: 0,
    })

    // Notify client that scan started
    this.sendToClient(clientId, {
      type: "scan_started",
      data: { sessionId: scanId, target: message.data.target },
    })

    // Simulate scan progress
    this.simulateScanProgress(clientId, scanId)
  }

  simulateScanProgress(clientId, scanId) {
    const scan = this.activeScans.get(scanId)
    if (!scan) return

    const progressInterval = setInterval(() => {
      scan.progress += Math.random() * 15

      if (scan.progress < 100) {
        this.sendToClient(clientId, {
          type: "scan_progress",
          data: {
            sessionId: scanId,
            progress: Math.min(scan.progress, 100),
            stage: this.getScanStage(scan.progress),
          },
        })
      } else {
        clearInterval(progressInterval)

        // Send completion message
        this.sendToClient(clientId, {
          type: "scan_complete",
          data: {
            sessionId: scanId,
            results: this.generateMockResults(),
            vulnerabilities: this.generateMockVulnerabilities(),
          },
        })

        // Clean up
        this.activeScans.delete(scanId)
      }
    }, 1000)

    // Store interval for cleanup
    scan.progressInterval = progressInterval
  }

  stopScan(scanId) {
    const scan = this.activeScans.get(scanId)
    if (scan) {
      if (scan.progressInterval) {
        clearInterval(scan.progressInterval)
      }

      this.sendToClient(scan.clientId, {
        type: "scan_stopped",
        data: { sessionId: scanId },
      })

      this.activeScans.delete(scanId)
    }
  }

  getScanStage(progress) {
    if (progress < 20) return "Host Discovery"
    if (progress < 40) return "Port Scanning"
    if (progress < 60) return "Service Detection"
    if (progress < 80) return "Vulnerability Analysis"
    return "Report Generation"
  }

  generateMockResults() {
    return {
      hostsFound: Math.floor(Math.random() * 10) + 1,
      portsOpen: Math.floor(Math.random() * 50) + 10,
      servicesDetected: Math.floor(Math.random() * 20) + 5,
    }
  }

  generateMockVulnerabilities() {
    const vulnerabilities = []
    const vulnCount = Math.floor(Math.random() * 5)

    for (let i = 0; i < vulnCount; i++) {
      vulnerabilities.push({
        id: `vuln-${Date.now()}-${i}`,
        severity: ["critical", "high", "medium", "low"][Math.floor(Math.random() * 4)],
        title: `Vulnerability ${i + 1}`,
        description: "Simulated vulnerability found during scan",
        affectedHost: `192.168.1.${100 + i}`,
        port: 22 + i,
      })
    }

    return vulnerabilities
  }

  startHeartbeat() {
    setInterval(() => {
      this.broadcast({
        type: "heartbeat",
        data: {
          serverTime: new Date().toISOString(),
          activeScans: this.activeScans.size,
          connectedClients: this.clients.size,
        },
      })
    }, 30000) // Every 30 seconds
  }

  stop() {
    if (this.server) {
      this.server.close()
      console.log("WebSocket server stopped")
    }
  }
}

// Start server if run directly
if (require.main === module) {
  const server = new PenTestWebSocketServer(8080)
  server.start()

  // Graceful shutdown
  process.on("SIGINT", () => {
    console.log("Shutting down WebSocket server...")
    server.stop()
    process.exit(0)
  })
}

module.exports = PenTestWebSocketServer
