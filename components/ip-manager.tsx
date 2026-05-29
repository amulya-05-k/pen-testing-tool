"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Plus, Trash2, Edit, Globe, Server, Smartphone, Monitor, AlertCircle, CheckCircle, Clock } from "lucide-react"

interface IPAddress {
  id: string
  ip: string
  hostname?: string
  status: "online" | "offline" | "scanning"
  deviceType: "server" | "workstation" | "mobile" | "network" | "unknown"
  lastSeen: string
  openPorts: number[]
  vulnerabilities: number
  notes?: string
}

export function IPManager() {
  const [ipAddresses, setIPAddresses] = useState<IPAddress[]>([
    {
      id: "1",
      ip: "192.168.1.1",
      hostname: "router.local",
      status: "online",
      deviceType: "network",
      lastSeen: "2 minutes ago",
      openPorts: [22, 80, 443],
      vulnerabilities: 0,
      notes: "Main router",
    },
    {
      id: "2",
      ip: "192.168.1.100",
      hostname: "server-01.local",
      status: "online",
      deviceType: "server",
      lastSeen: "1 minute ago",
      openPorts: [22, 80, 443, 3306],
      vulnerabilities: 2,
      notes: "Web server with database",
    },
    {
      id: "3",
      ip: "192.168.1.150",
      hostname: "workstation-05",
      status: "offline",
      deviceType: "workstation",
      lastSeen: "2 hours ago",
      openPorts: [135, 445],
      vulnerabilities: 1,
      notes: "Employee workstation",
    },
    {
      id: "4",
      ip: "192.168.1.200",
      status: "scanning",
      deviceType: "unknown",
      lastSeen: "Scanning...",
      openPorts: [],
      vulnerabilities: 0,
    },
  ])

  const [newIP, setNewIP] = useState("")
  const [newHostname, setNewHostname] = useState("")
  const [newNotes, setNewNotes] = useState("")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [editingIP, setEditingIP] = useState<IPAddress | null>(null)

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "online":
        return <CheckCircle className="h-4 w-4 text-green-400" />
      case "offline":
        return <AlertCircle className="h-4 w-4 text-accent" />
      case "scanning":
        return <Clock className="h-4 w-4 text-yellow-400" />
      default:
        return <AlertCircle className="h-4 w-4 text-muted-foreground" />
    }
  }

  const getDeviceIcon = (deviceType: string) => {
    switch (deviceType) {
      case "server":
        return <Server className="h-4 w-4" />
      case "workstation":
        return <Monitor className="h-4 w-4" />
      case "mobile":
        return <Smartphone className="h-4 w-4" />
      case "network":
        return <Globe className="h-4 w-4" />
      default:
        return <AlertCircle className="h-4 w-4" />
    }
  }

  const addIPAddress = () => {
    if (!newIP) return

    const newIPObj: IPAddress = {
      id: Date.now().toString(),
      ip: newIP,
      hostname: newHostname || undefined,
      status: "scanning",
      deviceType: "unknown",
      lastSeen: "Just added",
      openPorts: [],
      vulnerabilities: 0,
      notes: newNotes || undefined,
    }

    setIPAddresses([...ipAddresses, newIPObj])
    setNewIP("")
    setNewHostname("")
    setNewNotes("")
    setIsAddDialogOpen(false)

    // Simulate scanning process
    setTimeout(() => {
      setIPAddresses((prev) =>
        prev.map((ip) =>
          ip.id === newIPObj.id ? { ...ip, status: "online", lastSeen: "Just now", openPorts: [22, 80] } : ip,
        ),
      )
    }, 3000)
  }

  const removeIPAddress = (id: string) => {
    setIPAddresses(ipAddresses.filter((ip) => ip.id !== id))
  }

  const startScan = (id: string) => {
    setIPAddresses((prev) =>
      prev.map((ip) => (ip.id === id ? { ...ip, status: "scanning", lastSeen: "Scanning..." } : ip)),
    )

    // Simulate scan completion
    setTimeout(() => {
      setIPAddresses((prev) =>
        prev.map((ip) =>
          ip.id === id
            ? {
                ...ip,
                status: "online",
                lastSeen: "Just now",
                openPorts: [22, 80, 443],
                vulnerabilities: Math.floor(Math.random() * 3),
              }
            : ip,
        ),
      )
    }, 5000)
  }

  const bulkImport = () => {
    // Simulate bulk import of IP range
    const baseIP = "192.168.1."
    const newIPs: IPAddress[] = []

    for (let i = 10; i <= 20; i++) {
      newIPs.push({
        id: `bulk-${i}`,
        ip: `${baseIP}${i}`,
        status: "scanning",
        deviceType: "unknown",
        lastSeen: "Scanning...",
        openPorts: [],
        vulnerabilities: 0,
      })
    }

    setIPAddresses((prev) => [...prev, ...newIPs])

    // Simulate scanning completion
    setTimeout(() => {
      setIPAddresses((prev) =>
        prev.map((ip) =>
          ip.id.startsWith("bulk-")
            ? {
                ...ip,
                status: Math.random() > 0.3 ? "online" : "offline",
                lastSeen: Math.random() > 0.3 ? "Just now" : "5 minutes ago",
                openPorts: Math.random() > 0.5 ? [22, 80] : [],
                vulnerabilities: Math.floor(Math.random() * 2),
              }
            : ip,
        ),
      )
    }, 8000)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-balance">IP Address Management</h2>
          <p className="text-muted-foreground mt-2">Manage and monitor IP addresses in your network</p>
        </div>
        <div className="flex space-x-2">
          <Button onClick={bulkImport} variant="outline">
            Import Range
          </Button>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add IP
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New IP Address</DialogTitle>
                <DialogDescription>Add a new IP address to monitor and scan for vulnerabilities.</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="ip" className="text-right">
                    IP Address
                  </Label>
                  <Input
                    id="ip"
                    value={newIP}
                    onChange={(e) => setNewIP(e.target.value)}
                    placeholder="192.168.1.100"
                    className="col-span-3"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="hostname" className="text-right">
                    Hostname
                  </Label>
                  <Input
                    id="hostname"
                    value={newHostname}
                    onChange={(e) => setNewHostname(e.target.value)}
                    placeholder="server.local"
                    className="col-span-3"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="notes" className="text-right">
                    Notes
                  </Label>
                  <Textarea
                    id="notes"
                    value={newNotes}
                    onChange={(e) => setNewNotes(e.target.value)}
                    placeholder="Optional notes about this device"
                    className="col-span-3"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={addIPAddress}>Add IP Address</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total IPs</CardTitle>
            <Globe className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{ipAddresses.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Online</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-400">
              {ipAddresses.filter((ip) => ip.status === "online").length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Scanning</CardTitle>
            <Clock className="h-4 w-4 text-yellow-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-400">
              {ipAddresses.filter((ip) => ip.status === "scanning").length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">With Vulnerabilities</CardTitle>
            <AlertCircle className="h-4 w-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-accent">
              {ipAddresses.filter((ip) => ip.vulnerabilities > 0).length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* IP Address Table */}
      <Card>
        <CardHeader>
          <CardTitle>IP Address List</CardTitle>
          <CardDescription>All monitored IP addresses and their current status</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Status</TableHead>
                <TableHead>IP Address</TableHead>
                <TableHead>Hostname</TableHead>
                <TableHead>Device Type</TableHead>
                <TableHead>Open Ports</TableHead>
                <TableHead>Vulnerabilities</TableHead>
                <TableHead>Last Seen</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {ipAddresses.map((ip) => (
                <TableRow key={ip.id}>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      {getStatusIcon(ip.status)}
                      <Badge
                        variant={
                          ip.status === "online" ? "default" : ip.status === "offline" ? "destructive" : "secondary"
                        }
                      >
                        {ip.status}
                      </Badge>
                    </div>
                  </TableCell>
                  <TableCell className="font-mono">{ip.ip}</TableCell>
                  <TableCell>{ip.hostname || "-"}</TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      {getDeviceIcon(ip.deviceType)}
                      <span className="capitalize">{ip.deviceType}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {ip.openPorts.length > 0 ? (
                        ip.openPorts.slice(0, 3).map((port) => (
                          <Badge key={port} variant="outline" className="text-xs">
                            {port}
                          </Badge>
                        ))
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                      {ip.openPorts.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{ip.openPorts.length - 3}
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    {ip.vulnerabilities > 0 ? (
                      <Badge variant="destructive">{ip.vulnerabilities}</Badge>
                    ) : (
                      <Badge variant="outline" className="text-green-400 border-green-400">
                        0
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{ip.lastSeen}</TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => startScan(ip.id)}
                        disabled={ip.status === "scanning"}
                      >
                        {ip.status === "scanning" ? "Scanning..." : "Scan"}
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => setEditingIP(ip)}>
                        <Edit className="h-3 w-3" />
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => removeIPAddress(ip.id)}>
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
