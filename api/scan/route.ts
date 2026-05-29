import { type NextRequest, NextResponse } from "next/server"
import { nmapScanner } from "@/lib/nmap-scanner"

export async function POST(request: NextRequest) {
  try {
    const { target, scanType, ports } = await request.json()

    if (!target) {
      return NextResponse.json({ error: "Target is required" }, { status: 400 })
    }

    // Start the scan
    const results = await nmapScanner.startScan({
      target,
      scanType,
      ports,
    })

    return NextResponse.json({
      success: true,
      results,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error("Scan error:", error)
    return NextResponse.json({ error: "Failed to perform scan" }, { status: 500 })
  }
}

export async function DELETE() {
  try {
    nmapScanner.stopScan()
    return NextResponse.json({ success: true, message: "Scan stopped" })
  } catch (error) {
    console.error("Stop scan error:", error)
    return NextResponse.json({ error: "Failed to stop scan" }, { status: 500 })
  }
}
