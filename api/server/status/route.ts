import { NextResponse } from "next/server"

export async function GET() {
  try {
    // Simulate server status check
    const status = {
      online: true,
      version: "2.1.0",
      uptime: "2 days, 14 hours",
      activeScans: 0,
      capabilities: ["nmap_scanning", "vulnerability_detection", "ml_analysis", "report_generation"],
      systemHealth: {
        cpu: Math.floor(Math.random() * 30) + 10,
        memory: Math.floor(Math.random() * 40) + 30,
        disk: Math.floor(Math.random() * 20) + 15,
        network: "connected",
      },
      lastUpdate: new Date().toISOString(),
    }

    return NextResponse.json(status)
  } catch (error) {
    console.error("Server status error:", error)
    return NextResponse.json({ error: "Failed to get server status" }, { status: 500 })
  }
}
