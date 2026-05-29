"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Server,
  Wifi,
  WifiOff,
  RefreshCw,
  Activity,
  Cpu,
  HardDrive,
  Network,
  AlertTriangle,
  CheckCircle,
  Settings,
  Download,
  Upload,
  Play,
  Square,
  RotateCcw,
  Save,
} from "lucide-react"
import { wsClient } from "@/lib/websocket-client"
import { serverAPI } from "@/lib/server-api"

export function ServerStatus() {
  const [serverInfo, setServerInfo] = useState<any>(null)
  const [systemHealth, setSystemHealth] = useState<any>(null)
  const [vulnDatabase, setVulnDatabase] = useState<any>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [lastUpdate, setLastUpdate] = useState<string>("")
  const [updateDialogOpen, setUpdateDialogOpen] = useState(false)
  const [configDialogOpen, setConfigDialogOpen] = useState(false)
  const [maintenanceDialogOpen, setMaintenanceDialogOpen] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)
  const [updateProgress, setUpdateProgress] = useState(0)
  const [serverConfig, setServerConfig] = useState<any>({
    maxConcurrentScans: 5,
    scanTimeout: 300,
    autoUpdateVulnDB: true,
    logLevel: "info",
    enableWebSocket: true,
    apiRateLimit: 100,
  })

  useEffect(() => {
    initializeConnection()
    loadServerData()

    // Set up WebSocket event handlers
    wsClient.onMessage("heartbeat", (data) => {
      setIsConnected(true)
      setLastUpdate(new Date().toLocaleTimeString())
    })

    return () => {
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

  const loadServerData = async () => {
    setIsLoading(true)
    try {
      const [info, health, vulnDb] = await Promise.all([
        serverAPI.getServerInfo(),
        serverAPI.getSystemHealth(),
        serverAPI.getVulnerabilityDatabase(),
      ])

      setServerInfo(info)
      setSystemHealth(health)
      setVulnDatabase(vulnDb)
      setLastUpdate(new Date().toLocaleTimeString())
    } catch (error) {
      console.error("Failed to load server data:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const updateServer = async (updateType: string) => {
    setIsUpdating(true)
    setUpdateProgress(0)

    try {
      const progressInterval = setInterval(() => {
        setUpdateProgress((prev) => Math.min(prev + 10, 90))
      }, 500)

      switch (updateType) {
        case "vulnerability-db":
          await serverAPI.updateVulnerabilityDatabase()
          break
        case "server-software":
          await serverAPI.updateServerSoftware()
          break
        case "nmap-scripts":
          await serverAPI.updateNmapScripts()
          break
        case "ml-models":
          await serverAPI.updateMLModels()
          break
        case "all":
          await serverAPI.updateAll()
          break
      }

      clearInterval(progressInterval)
      setUpdateProgress(100)

      setTimeout(() => {
        setUpdateProgress(0)
        setIsUpdating(false)
        setUpdateDialogOpen(false)
        loadServerData()
      }, 1000)
    } catch (error) {
      console.error("Update failed:", error)
      setIsUpdating(false)
      setUpdateProgress(0)
    }
  }

  const updateServerConfig = async () => {
    try {
      await serverAPI.updateServerConfig(serverConfig)
      setConfigDialogOpen(false)
      loadServerData()
    } catch (error) {
      console.error("Failed to update server config:", error)
    }
  }

  const manageService = async (service: string, action: "start" | "stop" | "restart") => {
    try {
      await serverAPI.manageService(service, action)
      loadServerData()
    } catch (error) {
      console.error(`Failed to ${action} service ${service}:`, error)
    }
  }

  const performMaintenance = async (action: string) => {
    try {
      switch (action) {
        case "clear-cache":
          await serverAPI.clearCache()
          break
        case "cleanup-logs":
          await serverAPI.cleanupLogs()
          break
        case "optimize-db":
          await serverAPI.optimizeDatabase()
          break
        case "restart-server":
          await serverAPI.restartServer()
          break
      }
      setMaintenanceDialogOpen(false)
      loadServerData()
    } catch (error) {
      console.error("Maintenance action failed:", error)
    }
  }

  const getHealthColor = (value: number, type: "cpu" | "memory" | "disk") => {
    const thresholds = {
      cpu: { warning: 70, critical: 90 },
      memory: { warning: 80, critical: 95 },
      disk: { warning: 85, critical: 95 },
    }

    const threshold = thresholds[type]
    if (value >= threshold.critical) return "text-red-500"
    if (value >= threshold.warning) return "text-yellow-500"
    return "text-green-400"
  }

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center h-64">
          <div className="flex items-center space-x-2">
            <RefreshCw className="h-4 w-4 animate-spin" />
            <span>Loading server status...</span>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-2xl font-bold flex items-center space-x-2">
            <Server className="h-6 w-6 text-primary" />
            <span>Server Status</span>
          </h3>
          <p className="text-muted-foreground mt-1">Monitor pen-testing server health and connectivity</p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant={isConnected ? "default" : "destructive"} className="flex items-center space-x-1">
            {isConnected ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
            <span>{isConnected ? "Connected" : "Disconnected"}</span>
          </Badge>

          <Dialog open={updateDialogOpen} onOpenChange={setUpdateDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Update
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Update Server Components</DialogTitle>
                <DialogDescription>Select which components to update. This may take several minutes.</DialogDescription>
              </DialogHeader>

              {isUpdating ? (
                <div className="space-y-4">
                  <div className="flex items-center space-x-2">
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    <span>Updating server components...</span>
                  </div>
                  <Progress value={updateProgress} />
                  <p className="text-sm text-muted-foreground">{updateProgress}% complete</p>
                </div>
              ) : (
                <div className="space-y-3">
                  <Button onClick={() => updateServer("vulnerability-db")} className="w-full justify-start">
                    <Download className="h-4 w-4 mr-2" />
                    Update Vulnerability Database
                  </Button>
                  <Button
                    onClick={() => updateServer("server-software")}
                    className="w-full justify-start"
                    variant="outline"
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Update Server Software
                  </Button>
                  <Button
                    onClick={() => updateServer("nmap-scripts")}
                    className="w-full justify-start"
                    variant="outline"
                  >
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Update Nmap Scripts
                  </Button>
                  <Button onClick={() => updateServer("ml-models")} className="w-full justify-start" variant="outline">
                    <Activity className="h-4 w-4 mr-2" />
                    Update ML Models
                  </Button>
                  <Button onClick={() => updateServer("all")} className="w-full justify-start" variant="default">
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Update All Components
                  </Button>
                </div>
              )}
            </DialogContent>
          </Dialog>

          <Dialog open={configDialogOpen} onOpenChange={setConfigDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" variant="outline">
                <Settings className="h-4 w-4 mr-2" />
                Configure
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Server Configuration</DialogTitle>
                <DialogDescription>Update server settings and performance parameters.</DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="maxScans">Max Concurrent Scans</Label>
                    <Input
                      id="maxScans"
                      type="number"
                      value={serverConfig.maxConcurrentScans}
                      onChange={(e) =>
                        setServerConfig({ ...serverConfig, maxConcurrentScans: Number.parseInt(e.target.value) })
                      }
                    />
                  </div>
                  <div>
                    <Label htmlFor="timeout">Scan Timeout (seconds)</Label>
                    <Input
                      id="timeout"
                      type="number"
                      value={serverConfig.scanTimeout}
                      onChange={(e) =>
                        setServerConfig({ ...serverConfig, scanTimeout: Number.parseInt(e.target.value) })
                      }
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="logLevel">Log Level</Label>
                  <Select
                    value={serverConfig.logLevel}
                    onValueChange={(value) => setServerConfig({ ...serverConfig, logLevel: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="debug">Debug</SelectItem>
                      <SelectItem value="info">Info</SelectItem>
                      <SelectItem value="warn">Warning</SelectItem>
                      <SelectItem value="error">Error</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="autoUpdate">Auto-update Vulnerability DB</Label>
                  <Switch
                    id="autoUpdate"
                    checked={serverConfig.autoUpdateVulnDB}
                    onCheckedChange={(checked) => setServerConfig({ ...serverConfig, autoUpdateVulnDB: checked })}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="websocket">Enable WebSocket</Label>
                  <Switch
                    id="websocket"
                    checked={serverConfig.enableWebSocket}
                    onCheckedChange={(checked) => setServerConfig({ ...serverConfig, enableWebSocket: checked })}
                  />
                </div>

                <div className="flex justify-end space-x-2">
                  <Button variant="outline" onClick={() => setConfigDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={updateServerConfig}>
                    <Save className="h-4 w-4 mr-2" />
                    Save Configuration
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>

          <Dialog open={maintenanceDialogOpen} onOpenChange={setMaintenanceDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" variant="outline">
                <Settings className="h-4 w-4 mr-2" />
                Maintenance
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>System Maintenance</DialogTitle>
                <DialogDescription>Perform system maintenance and optimization tasks.</DialogDescription>
              </DialogHeader>

              <div className="space-y-3">
                <Button
                  onClick={() => performMaintenance("clear-cache")}
                  className="w-full justify-start"
                  variant="outline"
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Clear Cache
                </Button>
                <Button
                  onClick={() => performMaintenance("cleanup-logs")}
                  className="w-full justify-start"
                  variant="outline"
                >
                  <Settings className="h-4 w-4 mr-2" />
                  Cleanup Log Files
                </Button>
                <Button
                  onClick={() => performMaintenance("optimize-db")}
                  className="w-full justify-start"
                  variant="outline"
                >
                  <Activity className="h-4 w-4 mr-2" />
                  Optimize Database
                </Button>
                <Button
                  onClick={() => performMaintenance("restart-server")}
                  className="w-full justify-start"
                  variant="destructive"
                >
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Restart Server
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          <Button onClick={loadServerData} size="sm" variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="health">System Health</TabsTrigger>
          <TabsTrigger value="database">Vulnerability DB</TabsTrigger>
          <TabsTrigger value="services">Services</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Server Version</CardTitle>
                <Server className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{serverInfo?.version || "Unknown"}</div>
                <p className="text-xs text-muted-foreground">Last updated: {lastUpdate}</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Scans</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{serverInfo?.activeScans || 0}</div>
                <p className="text-xs text-muted-foreground">Currently running</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Uptime</CardTitle>
                <CheckCircle className="h-4 w-4 text-green-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{serverInfo?.uptime || "Unknown"}</div>
                <p className="text-xs text-muted-foreground">System uptime</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Connection</CardTitle>
                {isConnected ? (
                  <CheckCircle className="h-4 w-4 text-green-400" />
                ) : (
                  <AlertTriangle className="h-4 w-4 text-red-500" />
                )}
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{isConnected ? "Online" : "Offline"}</div>
                <p className="text-xs text-muted-foreground">WebSocket status</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Server Capabilities</CardTitle>
              <CardDescription>Available features and modules</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {serverInfo?.capabilities?.map((capability: string) => (
                  <Badge key={capability} variant="outline">
                    {capability.replace("_", " ").toUpperCase()}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="health" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">CPU Usage</CardTitle>
                <Cpu className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${getHealthColor(systemHealth?.cpu || 0, "cpu")}`}>
                  {systemHealth?.cpu || 0}%
                </div>
                <Progress value={systemHealth?.cpu || 0} className="mt-2" />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Memory Usage</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${getHealthColor(systemHealth?.memory || 0, "memory")}`}>
                  {systemHealth?.memory || 0}%
                </div>
                <Progress value={systemHealth?.memory || 0} className="mt-2" />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Disk Usage</CardTitle>
                <HardDrive className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${getHealthColor(systemHealth?.disk || 0, "disk")}`}>
                  {systemHealth?.disk || 0}%
                </div>
                <Progress value={systemHealth?.disk || 0} className="mt-2" />
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Network Status</CardTitle>
              <CardDescription>Network connectivity and performance</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-2">
                <Network className="h-5 w-5 text-green-400" />
                <span className="font-medium">Network: </span>
                <Badge variant="outline" className="text-green-400 border-green-400">
                  {systemHealth?.network || "Connected"}
                </Badge>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="database" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Vulnerability Database</span>
                <Button onClick={() => updateServer("vulnerability-db")} size="sm" disabled={isUpdating}>
                  <RefreshCw className={`h-4 w-4 mr-2 ${isUpdating ? "animate-spin" : ""}`} />
                  {isUpdating ? "Updating..." : "Update"}
                </Button>
              </CardTitle>
              <CardDescription>Current vulnerability signature database status</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {isUpdating && (
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    <span className="text-sm">Updating vulnerability database...</span>
                  </div>
                  <Progress value={updateProgress} />
                  <p className="text-xs text-muted-foreground">{updateProgress}% complete</p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Database Version</p>
                  <p className="font-mono text-lg">{vulnDatabase?.version}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Signatures</p>
                  <p className="text-lg font-semibold">{vulnDatabase?.signatures?.toLocaleString()}</p>
                </div>
              </div>

              <div>
                <p className="text-sm text-muted-foreground mb-2">Last Updated</p>
                <p className="text-sm">
                  {vulnDatabase?.lastUpdate ? new Date(vulnDatabase.lastUpdate).toLocaleString() : "Unknown"}
                </p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground mb-2">Categories</p>
                <div className="space-y-2">
                  {vulnDatabase?.categories &&
                    Object.entries(vulnDatabase.categories).map(([category, count]) => (
                      <div key={category} className="flex items-center justify-between">
                        <span className="text-sm">{category}</span>
                        <Badge variant="outline">{(count as number).toLocaleString()}</Badge>
                      </div>
                    ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="services" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>System Services</CardTitle>
              <CardDescription>Status of core pen-testing services with management controls</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {systemHealth?.services &&
                  Object.entries(systemHealth.services).map(([service, status]) => (
                    <div key={service} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div
                          className={`w-3 h-3 rounded-full ${status === "running" ? "bg-green-400" : "bg-red-500"}`}
                        />
                        <span className="font-medium capitalize">{service.replace("_", " ")}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant={status === "running" ? "default" : "destructive"}>{status as string}</Badge>
                        <div className="flex space-x-1">
                          {status === "running" ? (
                            <Button size="sm" variant="outline" onClick={() => manageService(service, "stop")}>
                              <Square className="h-3 w-3" />
                            </Button>
                          ) : (
                            <Button size="sm" variant="outline" onClick={() => manageService(service, "start")}>
                              <Play className="h-3 w-3" />
                            </Button>
                          )}
                          <Button size="sm" variant="outline" onClick={() => manageService(service, "restart")}>
                            <RotateCcw className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
