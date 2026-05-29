// WebSocket client for real-time communication with the pen-testing server

export interface ScanMessage {
  type: "scan_start" | "scan_progress" | "scan_complete" | "scan_error" | "vulnerability_found"
  data: any
  timestamp: string
  sessionId: string
}

export interface ServerStatus {
  online: boolean
  version: string
  activeScans: number
  lastHeartbeat: string
}

export class WebSocketClient {
  private ws: WebSocket | null = null
  private reconnectAttempts = 0
  private maxReconnectAttempts = 5
  private reconnectDelay = 1000
  private heartbeatInterval: NodeJS.Timeout | null = null
  private messageHandlers: Map<string, (data: any) => void> = new Map()
  private serverStatus: ServerStatus = {
    online: false,
    version: "Unknown",
    activeScans: 0,
    lastHeartbeat: "",
  }

  constructor(private url = "ws://localhost:8080") {}

  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        // In a real implementation, this would connect to an actual WebSocket server
        // For demo purposes, we'll simulate the connection
        this.simulateConnection()
        resolve()
      } catch (error) {
        reject(error)
      }
    })
  }

  private simulateConnection() {
    // Simulate WebSocket connection for demo
    this.serverStatus.online = true
    this.serverStatus.version = "2.1.0"
    this.serverStatus.lastHeartbeat = new Date().toISOString()

    // Simulate heartbeat
    this.heartbeatInterval = setInterval(() => {
      this.serverStatus.lastHeartbeat = new Date().toISOString()
      this.notifyHandlers("heartbeat", this.serverStatus)
    }, 30000)

    console.log("WebSocket connection simulated")
  }

  disconnect() {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval)
      this.heartbeatInterval = null
    }

    this.serverStatus.online = false
    this.ws = null
    console.log("WebSocket disconnected")
  }

  send(message: ScanMessage) {
    if (!this.serverStatus.online) {
      throw new Error("WebSocket not connected")
    }

    // Simulate sending message to server
    console.log("Sending message:", message)

    // Simulate server response based on message type
    setTimeout(() => {
      this.handleServerMessage(message)
    }, 100)
  }

  private handleServerMessage(originalMessage: ScanMessage) {
    // Simulate different server responses
    switch (originalMessage.type) {
      case "scan_start":
        this.serverStatus.activeScans++
        this.notifyHandlers("scan_started", {
          sessionId: originalMessage.sessionId,
          target: originalMessage.data.target,
        })

        // Simulate scan progress updates
        this.simulateScanProgress(originalMessage.sessionId)
        break

      default:
        console.log("Unhandled message type:", originalMessage.type)
    }
  }

  private simulateScanProgress(sessionId: string) {
    let progress = 0
    const progressInterval = setInterval(() => {
      progress += Math.random() * 15

      if (progress < 100) {
        this.notifyHandlers("scan_progress", {
          sessionId,
          progress: Math.min(progress, 100),
          stage: this.getScanStage(progress),
        })
      } else {
        clearInterval(progressInterval)
        this.serverStatus.activeScans = Math.max(0, this.serverStatus.activeScans - 1)

        // Simulate scan completion with results
        this.notifyHandlers("scan_complete", {
          sessionId,
          results: this.generateMockScanResults(),
          vulnerabilities: this.generateMockVulnerabilities(),
        })
      }
    }, 1000)
  }

  private getScanStage(progress: number): string {
    if (progress < 20) return "Host Discovery"
    if (progress < 40) return "Port Scanning"
    if (progress < 60) return "Service Detection"
    if (progress < 80) return "Vulnerability Analysis"
    return "Report Generation"
  }

  private generateMockScanResults() {
    return {
      hostsFound: Math.floor(Math.random() * 10) + 1,
      portsOpen: Math.floor(Math.random() * 50) + 10,
      servicesDetected: Math.floor(Math.random() * 20) + 5,
    }
  }

  private generateMockVulnerabilities() {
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

  onMessage(type: string, handler: (data: any) => void) {
    this.messageHandlers.set(type, handler)
  }

  offMessage(type: string) {
    this.messageHandlers.delete(type)
  }

  private notifyHandlers(type: string, data: any) {
    const handler = this.messageHandlers.get(type)
    if (handler) {
      handler(data)
    }
  }

  getServerStatus(): ServerStatus {
    return { ...this.serverStatus }
  }

  isConnected(): boolean {
    return this.serverStatus.online
  }

  // Simulate different scan types
  async startNetworkScan(target: string, scanType: string): Promise<string> {
    const sessionId = `scan-${Date.now()}`

    const message: ScanMessage = {
      type: "scan_start",
      data: { target, scanType },
      timestamp: new Date().toISOString(),
      sessionId,
    }

    this.send(message)
    return sessionId
  }

  async stopScan(sessionId: string): Promise<void> {
    const message: ScanMessage = {
      type: "scan_error",
      data: { reason: "User cancelled" },
      timestamp: new Date().toISOString(),
      sessionId,
    }

    this.send(message)
  }
}

// Export singleton instance
export const wsClient = new WebSocketClient()
