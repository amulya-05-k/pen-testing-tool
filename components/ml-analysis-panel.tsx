"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Brain, Zap, TrendingUp, AlertTriangle, CheckCircle, RefreshCw, Database } from "lucide-react"

interface MLAnalysisProps {
  scanResults?: any[]
  onAnalysisComplete?: (analysis: any) => void
}

export function MLAnalysisPanel({ scanResults, onAnalysisComplete }: MLAnalysisProps) {
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analysisProgress, setAnalysisProgress] = useState(0)
  const [analysis, setAnalysis] = useState<any>(null)
  const [modelInfo, setModelInfo] = useState({
    version: "1.2.3",
    lastUpdated: "2024-01-15T10:30:00Z",
    signatures: 1247,
  })

  const startAnalysis = async () => {
    if (!scanResults || scanResults.length === 0) return

    setIsAnalyzing(true)
    setAnalysisProgress(0)

    // Simulate ML analysis progress
    const progressInterval = setInterval(() => {
      setAnalysisProgress((prev) => {
        if (prev >= 100) {
          clearInterval(progressInterval)
          return 100
        }
        return prev + Math.random() * 15
      })
    }, 500)

    try {
      // Call ML analysis API
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nmapResults: scanResults }),
      })

      const result = await response.json()

      if (result.success) {
        setAnalysis(result.analysis)
        onAnalysisComplete?.(result.analysis)
      }
    } catch (error) {
      console.error("Analysis failed:", error)
    } finally {
      setIsAnalyzing(false)
      clearInterval(progressInterval)
    }
  }

  const updateModel = async () => {
    // Simulate model update
    console.log("Updating ML model...")
    await new Promise((resolve) => setTimeout(resolve, 2000))
    setModelInfo((prev) => ({
      ...prev,
      lastUpdated: new Date().toISOString(),
      signatures: prev.signatures + Math.floor(Math.random() * 50),
    }))
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-2xl font-bold flex items-center space-x-2">
            <Brain className="h-6 w-6 text-primary" />
            <span>ML Vulnerability Analysis</span>
          </h3>
          <p className="text-muted-foreground mt-1">AI-powered vulnerability detection and risk assessment</p>
        </div>
        <div className="flex space-x-2">
          <Button onClick={updateModel} variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Update Model
          </Button>
          <Button onClick={startAnalysis} disabled={isAnalyzing || !scanResults?.length}>
            <Zap className="h-4 w-4 mr-2" />
            {isAnalyzing ? "Analyzing..." : "Start Analysis"}
          </Button>
        </div>
      </div>

      {/* Model Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Database className="h-5 w-5" />
            <span>ML Model Status</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Model Version</p>
              <p className="font-mono text-lg">{modelInfo.version}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Last Updated</p>
              <p className="text-sm">{new Date(modelInfo.lastUpdated).toLocaleString()}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Vulnerability Signatures</p>
              <p className="text-lg font-semibold">{modelInfo.signatures.toLocaleString()}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Analysis Progress */}
      {isAnalyzing && (
        <Card>
          <CardHeader>
            <CardTitle>Analysis in Progress</CardTitle>
            <CardDescription>ML model is analyzing scan results for vulnerabilities</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Processing scan data...</span>
                <span className="text-sm text-muted-foreground">{Math.round(analysisProgress)}%</span>
              </div>
              <Progress value={analysisProgress} className="w-full" />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Analysis Results */}
      {analysis && (
        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="vulnerabilities">Vulnerabilities</TabsTrigger>
            <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            {/* Risk Score */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <TrendingUp className="h-5 w-5" />
                  <span>Risk Assessment</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">Overall Risk Score</p>
                    <div className="flex items-center space-x-2">
                      <div className="text-3xl font-bold">{analysis.riskScore?.toFixed(1) || "0.0"}</div>
                      <div className="text-sm text-muted-foreground">/ 10.0</div>
                    </div>
                    <Progress value={(analysis.riskScore || 0) * 10} className="w-full" />
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">Analysis Summary</p>
                    <div className="space-y-1">
                      <p className="text-sm">
                        <span className="font-medium">{analysis.totalHosts}</span> hosts analyzed
                      </p>
                      <p className="text-sm">
                        <span className="font-medium">{analysis.totalPorts}</span> ports scanned
                      </p>
                      <p className="text-sm">
                        <span className="font-medium">{analysis.vulnerabilities?.length || 0}</span> vulnerabilities
                        found
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Risk Summary */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Critical</CardTitle>
                  <AlertTriangle className="h-4 w-4 text-red-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-red-500">{analysis.riskSummary?.critical || 0}</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">High</CardTitle>
                  <AlertTriangle className="h-4 w-4 text-orange-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-orange-500">{analysis.riskSummary?.high || 0}</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Medium</CardTitle>
                  <AlertTriangle className="h-4 w-4 text-yellow-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-yellow-500">{analysis.riskSummary?.medium || 0}</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Low</CardTitle>
                  <CheckCircle className="h-4 w-4 text-green-400" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-400">{analysis.riskSummary?.low || 0}</div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="vulnerabilities" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Detected Vulnerabilities</CardTitle>
                <CardDescription>ML-identified security vulnerabilities with confidence scores</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {analysis.vulnerabilities?.map((vuln: any, index: number) => (
                    <div key={index} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <Badge
                            className={
                              vuln.vulnerability?.severity === "critical"
                                ? "bg-red-600 text-white"
                                : vuln.vulnerability?.severity === "high"
                                  ? "bg-red-500 text-white"
                                  : vuln.vulnerability?.severity === "medium"
                                    ? "bg-yellow-500 text-white"
                                    : "bg-blue-500 text-white"
                            }
                          >
                            {vuln.vulnerability?.severity?.toUpperCase()}
                          </Badge>
                          <span className="font-medium">
                            {vuln.ip}:{vuln.port}
                          </span>
                          <span className="text-sm text-muted-foreground">({vuln.service})</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="text-sm text-muted-foreground">
                            Confidence: {Math.round((vuln.vulnerability?.confidence || 0) * 100)}%
                          </span>
                          <span className="text-sm text-muted-foreground">
                            Score: {vuln.vulnerability?.score?.toFixed(1)}/10
                          </span>
                        </div>
                      </div>
                      <p className="text-sm mb-2">{vuln.vulnerability?.description}</p>
                      {vuln.vulnerability?.cve && (
                        <p className="text-xs text-muted-foreground">CVE: {vuln.vulnerability.cve}</p>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="recommendations" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Security Recommendations</CardTitle>
                <CardDescription>AI-generated recommendations based on analysis results</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {analysis.recommendations?.map((rec: string, index: number) => (
                    <div key={index} className="flex items-start space-x-3 p-3 bg-muted rounded-lg">
                      <CheckCircle className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                      <p className="text-sm">{rec}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}
    </div>
  )
}
