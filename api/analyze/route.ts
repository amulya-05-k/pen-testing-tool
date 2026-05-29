import { type NextRequest, NextResponse } from "next/server"
import { vulnerabilityAnalyzer } from "@/lib/vulnerability-analyzer"

export async function POST(request: NextRequest) {
  try {
    const { nmapResults } = await request.json()

    if (!nmapResults || !Array.isArray(nmapResults)) {
      return NextResponse.json({ error: "Invalid nmap results" }, { status: 400 })
    }

    // Perform ML-based vulnerability analysis
    const analysis = await vulnerabilityAnalyzer.analyzeNmapResults(nmapResults)
    const riskScore = await vulnerabilityAnalyzer.generateRiskScore(analysis)
    const recommendations = await vulnerabilityAnalyzer.generateRecommendations(analysis)

    return NextResponse.json({
      success: true,
      analysis: {
        ...analysis,
        riskScore,
        recommendations,
      },
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error("Analysis error:", error)
    return NextResponse.json({ error: "Failed to analyze vulnerabilities" }, { status: 500 })
  }
}
