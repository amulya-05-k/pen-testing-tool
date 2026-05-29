"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Shield,
  Network,
  FileText,
  Settings,
  Activity,
  AlertTriangle,
  CheckCircle,
  Brain,
  Server,
  TrendingUp,
  Zap,
  Clock,
  Users,
  Database,
} from "lucide-react"
import { IPManager } from "@/components/ip-manager"
import { VulnerabilityScanner } from "@/components/vulnerability-scanner"
import { ReportGenerator } from "@/components/report-generator"
import { MLAnalysisPanel } from "@/components/ml-analysis-panel"
import { ServerStatus } from "@/components/server-status"
import { wsClient } from "@/lib/websocket-client"

export function Dashboard() {
  const [activeTab, setActiveTab] = useState("overview")
  const [dashboardData, setDashboardData] = useState({
    activeIPs: 24,
    vulnerabilities: 7,
    secureHosts: 17,
    lastScanTime: "2h ago",
    criticalVulns: 3,
    mediumVulns: 4,
    recentActivity: [
      {
        id: "1",
        type: "critical",
        title: "Critical vulnerability detected",
        description: "192.168.1.100 - Port 22 SSH vulnerability",
        time: "5 minutes ago",
        severity: "critical",
      },
      {
        id: "2",
        type: "success",
        title: "Scan completed successfully",
        description: "Network range 192.168.1.0/24",
        time: "2 hours ago",
        severity: "info",
      },
      {
        id: "3",
        type: "info",
        title: "New IP addresses discovered",
        description: "2 new hosts added to monitoring",
        time: "3 hours ago",
        severity: "info",
      },
      {
        id: "4",
        type: "warning",
        title: "ML model updated",
        description: "Vulnerability database refreshed with 150 new signatures",
        time: "6 hours ago",
        severity: "medium",
      },
    ],
  })
  const [isConnected, setIsConnected] = useState(false)
  const [scanResults, setScanResults] = useState<any[]>([])

  useEffect(() => {
    // Initialize WebSocket connection
    initializeConnection()

    // Set up real-time event handlers
    wsClient.onMessage("scan_complete", (data) => {
      setScanResults((prev) => [...prev, data])
      updateDashboardStats(data)
    })

    wsClient.onMessage("vulnerability_found", (data) => {
      addRecentActivity({
        type: "critical",
        title: "New vulnerability detected",
        description: `${data.ip}:${data.port} - ${data.service}`,
        time: "Just now",
        severity: data.severity,
      })
    })

    wsClient.onMessage("heartbeat", (data) => {
      setIsConnected(true)
    })

    return () => {
      wsClient.offMessage("scan_complete")
      wsClient.offMessage("vulnerability_found")
      wsClient.offMessage("heartbeat")
    }
  }, [])

  const initializeConnection = async () => {
    try {
      await wsClient.connect()
      setIsConnected(true)
    } catch (error) {
      console.error("Failed to connect to server:", error)
      setIsConnected(false)
    }
  }

  const updateDashboardStats = (scanData: any) => {
    setDashboardData((prev) => ({
      ...prev,
      lastScanTime: "Just now",
      vulnerabilities: prev.vulnerabilities + (scanData.vulnerabilities?.length || 0),
    }))
  }

  const addRecentActivity = (activity: any) => {
    setDashboardData((prev) => ({
      ...prev,
      recentActivity: [{ ...activity, id: Date.now().toString() }, ...prev.recentActivity.slice(0, 9)],
    }))
  }

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "critical":
        return <AlertTriangle className="h-4 w-4 text-red-500" />
      case "success":
        return <CheckCircle className="h-4 w-4 text-green-400" />
      case "warning":
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />
      default:
        return <Network className="h-4 w-4 text-primary" />
    }
  }

  const getActivityBadge = (severity: string) => {
    switch (severity) {
      case "critical":
        return <Badge variant="destructive">Critical</Badge>
      case "medium":
        return <Badge variant="secondary">Medium</Badge>
      case "info":
        return <Badge variant="outline">Info</Badge>
      default:
        return <Badge variant="outline">Info</Badge>
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="flex h-16 items-center px-6">
          <div className="flex items-center space-x-2">
            <Shield className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold text-card-foreground">AutoPenTest</h1>
          </div>
          <div className="ml-auto flex items-center space-x-4">
            <Badge variant={isConnected ? "default" : "destructive"} className="flex items-center space-x-1">
              <Activity className="h-3 w-3" />
              <span>{isConnected ? "System Online" : "System Offline"}</span>
            </Badge>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 border-r border-border bg-sidebar">
          <nav className="p-4 space-y-2">
            <Button
              variant={activeTab === "overview" ? "default" : "ghost"}
              className="w-full justify-start"
              onClick={() => setActiveTab("overview")}
            >
              <Activity className="h-4 w-4 mr-2" />
              Overview
            </Button>
            <Button
              variant={activeTab === "ip-manager" ? "default" : "ghost"}
              className="w-full justify-start"
              onClick={() => setActiveTab("ip-manager")}
            >
              <Network className="h-4 w-4 mr-2" />
              IP Management
            </Button>
            <Button
              variant={activeTab === "scanner" ? "default" : "ghost"}
              className="w-full justify-start"
              onClick={() => setActiveTab("scanner")}
            >
              <Shield className="h-4 w-4 mr-2" />
              Vulnerability Scanner
            </Button>
            <Button
              variant={activeTab === "ml-analysis" ? "default" : "ghost"}
              className="w-full justify-start"
              onClick={() => setActiveTab("ml-analysis")}
            >
              <Brain className="h-4 w-4 mr-2" />
              ML Analysis
            </Button>
            <Button
              variant={activeTab === "reports" ? "default" : "ghost"}
              className="w-full justify-start"
              onClick={() => setActiveTab("reports")}
            >
              <FileText className="h-4 w-4 mr-2" />
              Security Reports
            </Button>
            <Button
              variant={activeTab === "server-status" ? "default" : "ghost"}
              className="w-full justify-start"
              onClick={() => setActiveTab("server-status")}
            >
              <Server className="h-4 w-4 mr-2" />
              Server Status
            </Button>
            <Button
              variant={activeTab === "settings" ? "default" : "ghost"}
              className="w-full justify-start"
              onClick={() => setActiveTab("settings")}
            >
              <Settings className="h-4 w-4 mr-2" />
              Settings
            </Button>
          </nav>
        </aside>

        {/* Content Area */}
        <main className="flex-1 p-6">
          {activeTab === "overview" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-3xl font-bold text-balance">Security Dashboard</h2>
                <p className="text-muted-foreground mt-2">
                  Monitor your network security and vulnerability assessments
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Active IPs</CardTitle>
                    <Network className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{dashboardData.activeIPs}</div>
                    <p className="text-xs text-muted-foreground">+2 from last scan</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Vulnerabilities</CardTitle>
                    <AlertTriangle className="h-4 w-4 text-accent" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-accent">{dashboardData.vulnerabilities}</div>
                    <p className="text-xs text-muted-foreground">
                      {dashboardData.criticalVulns} critical, {dashboardData.mediumVulns} medium
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Secure Hosts</CardTitle>
                    <CheckCircle className="h-4 w-4 text-green-400" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-green-400">{dashboardData.secureHosts}</div>
                    <p className="text-xs text-muted-foreground">No issues found</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Last Scan</CardTitle>
                    <Clock className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{dashboardData.lastScanTime}</div>
                    <p className="text-xs text-muted-foreground">Completed successfully</p>
                  </CardContent>
                </Card>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card
                  className="cursor-pointer hover:bg-muted/50 transition-colors"
                  onClick={() => setActiveTab("scanner")}
                >
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Zap className="h-5 w-5 text-primary" />
                      <span>Quick Scan</span>
                    </CardTitle>
                    <CardDescription>Start a rapid network vulnerability scan</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button className="w-full">Start Quick Scan</Button>
                  </CardContent>
                </Card>

                <Card
                  className="cursor-pointer hover:bg-muted/50 transition-colors"
                  onClick={() => setActiveTab("ml-analysis")}
                >
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Brain className="h-5 w-5 text-primary" />
                      <span>ML Analysis</span>
                    </CardTitle>
                    <CardDescription>Run AI-powered vulnerability detection</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button className="w-full bg-transparent" variant="outline">
                      Analyze Results
                    </Button>
                  </CardContent>
                </Card>

                <Card
                  className="cursor-pointer hover:bg-muted/50 transition-colors"
                  onClick={() => setActiveTab("reports")}
                >
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <FileText className="h-5 w-5 text-primary" />
                      <span>Generate Report</span>
                    </CardTitle>
                    <CardDescription>Create comprehensive security report</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button className="w-full bg-transparent" variant="outline">
                      New Report
                    </Button>
                  </CardContent>
                </Card>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Recent Activity</CardTitle>
                    <CardDescription>Latest security events and scan results</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {dashboardData.recentActivity.slice(0, 5).map((activity) => (
                        <div key={activity.id} className="flex items-center space-x-4 p-3 rounded-lg border">
                          {getActivityIcon(activity.type)}
                          <div className="flex-1">
                            <p className="text-sm font-medium">{activity.title}</p>
                            <p className="text-xs text-muted-foreground">{activity.description}</p>
                            <p className="text-xs text-muted-foreground mt-1">{activity.time}</p>
                          </div>
                          {getActivityBadge(activity.severity)}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>System Overview</CardTitle>
                    <CardDescription>Current system status and metrics</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <Server className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">Server Status</span>
                        </div>
                        <Badge variant={isConnected ? "default" : "destructive"}>
                          {isConnected ? "Online" : "Offline"}
                        </Badge>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <Database className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">Vulnerability DB</span>
                        </div>
                        <Badge variant="outline">15,247 signatures</Badge>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <Brain className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">ML Model</span>
                        </div>
                        <Badge variant="outline">v1.2.3</Badge>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <Users className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">Active Scans</span>
                        </div>
                        <Badge variant="secondary">0</Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <TrendingUp className="h-5 w-5" />
                    <span>Security Trends</span>
                  </CardTitle>
                  <CardDescription>Risk assessment over time</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-400">↓ 15%</div>
                      <p className="text-sm text-muted-foreground">Critical vulnerabilities</p>
                      <p className="text-xs text-muted-foreground">vs last month</p>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-400">↑ 8%</div>
                      <p className="text-sm text-muted-foreground">Hosts monitored</p>
                      <p className="text-xs text-muted-foreground">vs last month</p>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-primary">7.2/10</div>
                      <p className="text-sm text-muted-foreground">Average risk score</p>
                      <p className="text-xs text-muted-foreground">current assessment</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "ip-manager" && <IPManager />}
          {activeTab === "scanner" && <VulnerabilityScanner />}
          {activeTab === "ml-analysis" && <MLAnalysisPanel scanResults={scanResults} />}
          {activeTab === "reports" && <ReportGenerator />}
          {activeTab === "server-status" && <ServerStatus />}

          {activeTab === "settings" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-3xl font-bold">Settings</h2>
                <p className="text-muted-foreground mt-2">Configure your penetration testing environment</p>
              </div>

              <Tabs defaultValue="scanner" className="space-y-4">
                <TabsList>
                  <TabsTrigger value="scanner">Scanner</TabsTrigger>
                  <TabsTrigger value="ml">ML Model</TabsTrigger>
                  <TabsTrigger value="reports">Reports</TabsTrigger>
                  <TabsTrigger value="notifications">Notifications</TabsTrigger>
                </TabsList>

                <TabsContent value="scanner" className="space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle>Scanner Configuration</CardTitle>
                      <CardDescription>Adjust scanning parameters and timing</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div>
                          <label className="text-sm font-medium">Default Scan Type</label>
                          <p className="text-sm text-muted-foreground">Quick scan for regular monitoring</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium">Scan Timeout</label>
                          <p className="text-sm text-muted-foreground">30 minutes maximum per scan</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium">Concurrent Scans</label>
                          <p className="text-sm text-muted-foreground">Maximum 3 simultaneous scans</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="ml" className="space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle>ML Model Settings</CardTitle>
                      <CardDescription>Configure AI-powered vulnerability detection</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div>
                          <label className="text-sm font-medium">Model Version</label>
                          <p className="text-sm text-muted-foreground">v1.2.3 (Latest)</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium">Confidence Threshold</label>
                          <p className="text-sm text-muted-foreground">70% minimum confidence for alerts</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium">Auto-Update</label>
                          <p className="text-sm text-muted-foreground">Enabled - Weekly updates</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="reports" className="space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle>Report Configuration</CardTitle>
                      <CardDescription>Customize report generation and delivery</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div>
                          <label className="text-sm font-medium">Default Format</label>
                          <p className="text-sm text-muted-foreground">PDF with executive summary</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium">Auto-Generate</label>
                          <p className="text-sm text-muted-foreground">After each completed scan</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium">Retention Period</label>
                          <p className="text-sm text-muted-foreground">90 days for scan results</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="notifications" className="space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle>Notification Settings</CardTitle>
                      <CardDescription>Configure alerts and notifications</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div>
                          <label className="text-sm font-medium">Critical Vulnerabilities</label>
                          <p className="text-sm text-muted-foreground">Immediate email alerts enabled</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium">Scan Completion</label>
                          <p className="text-sm text-muted-foreground">Dashboard notifications only</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium">System Health</label>
                          <p className="text-sm text-muted-foreground">Weekly status reports</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
