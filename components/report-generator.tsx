"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  FileText,
  Download,
  Eye,
  Share,
  AlertTriangle,
  CheckCircle,
  TrendingUp,
  BarChart3,
  Copy,
  Mail,
  Link,
  Users,
} from "lucide-react"
import { toast } from "@/hooks/use-toast"

interface SecurityReport {
  id: string
  title: string
  client: string
  assessor: string
  date: string
  status: "draft" | "completed" | "delivered"
  executiveSummary: string
  findings: ReportFinding[]
  recommendations: string[]
  riskScore: number
  scope: string[]
}

interface ReportFinding {
  id: string
  title: string
  severity: "critical" | "high" | "medium" | "low"
  cve?: string
  description: string
  impact: string
  remediation: string
  affectedSystems: string[]
  evidence: string[]
}

export function ReportGenerator() {
  const [reports, setReports] = useState<SecurityReport[]>([
    {
      id: "1",
      title: "Network Security Assessment - Q1 2024",
      client: "Acme Corporation",
      assessor: "Security Team",
      date: "2024-01-15",
      status: "completed",
      executiveSummary:
        "This assessment identified several critical vulnerabilities in the network infrastructure that require immediate attention.",
      findings: [
        {
          id: "1-1",
          title: "SSH Authentication Bypass",
          severity: "critical",
          cve: "CVE-2023-38408",
          description: "OpenSSH vulnerability allowing remote code execution",
          impact: "Attackers could gain unauthorized access to critical systems",
          remediation: "Update OpenSSH to version 8.0 or later",
          affectedSystems: ["192.168.1.100", "192.168.1.101"],
          evidence: ["SSH banner analysis", "Version fingerprinting"],
        },
        {
          id: "1-2",
          title: "MySQL Authentication Weakness",
          severity: "medium",
          cve: "CVE-2023-21980",
          description: "MySQL service has weak authentication configuration",
          impact: "Potential unauthorized database access",
          remediation: "Enable SSL/TLS and implement strong authentication",
          affectedSystems: ["192.168.1.100"],
          evidence: ["Database connection analysis"],
        },
      ],
      recommendations: [
        "Implement regular security updates",
        "Enable multi-factor authentication",
        "Conduct quarterly security assessments",
      ],
      riskScore: 7.2,
      scope: ["192.168.1.0/24", "Web applications", "Database servers"],
    },
  ])

  const [selectedReport, setSelectedReport] = useState<SecurityReport | null>(reports[0])
  const [isGenerating, setIsGenerating] = useState(false)
  const [newReportDialog, setNewReportDialog] = useState(false)
  const [newReportData, setNewReportData] = useState({
    title: "",
    client: "",
    assessor: "",
    scope: "",
  })

  const [previewDialog, setPreviewDialog] = useState(false)
  const [shareDialog, setShareDialog] = useState(false)
  const [shareSettings, setShareSettings] = useState({
    method: "link",
    email: "",
    message: "",
    expiry: "7",
    password: "",
    allowDownload: true,
    allowComments: false,
  })

  const generateReport = async (scanData?: any, analysisData?: any) => {
    setIsGenerating(true)

    // Simulate report generation
    await new Promise((resolve) => setTimeout(resolve, 3000))

    const newReport: SecurityReport = {
      id: Date.now().toString(),
      title: newReportData.title || `Security Assessment - ${new Date().toLocaleDateString()}`,
      client: newReportData.client || "Unknown Client",
      assessor: newReportData.assessor || "Security Team",
      date: new Date().toISOString().split("T")[0],
      status: "draft",
      executiveSummary: "Automated security assessment completed. Review findings and recommendations below.",
      findings: generateMockFindings(scanData, analysisData),
      recommendations: [
        "Address critical vulnerabilities immediately",
        "Implement network segmentation",
        "Enable comprehensive logging and monitoring",
        "Conduct regular security training",
      ],
      riskScore: Math.random() * 4 + 4, // 4-8 range
      scope: newReportData.scope
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    }

    setReports((prev) => [newReport, ...prev])
    setSelectedReport(newReport)
    setIsGenerating(false)
    setNewReportDialog(false)
    setNewReportData({ title: "", client: "", assessor: "", scope: "" })
  }

  const generateMockFindings = (scanData?: any, analysisData?: any): ReportFinding[] => {
    const mockFindings: ReportFinding[] = [
      {
        id: `${Date.now()}-1`,
        title: "Outdated SSH Service",
        severity: "high",
        cve: "CVE-2023-38408",
        description: "SSH service running outdated version with known vulnerabilities",
        impact: "Remote attackers could exploit authentication bypass vulnerability",
        remediation: "Update SSH service to latest version and disable password authentication",
        affectedSystems: ["192.168.1.100", "192.168.1.150"],
        evidence: ["Service version detection", "Vulnerability database match"],
      },
      {
        id: `${Date.now()}-2`,
        title: "Unencrypted Database Connection",
        severity: "medium",
        description: "Database service allows unencrypted connections",
        impact: "Sensitive data could be intercepted during transmission",
        remediation: "Enable SSL/TLS encryption for all database connections",
        affectedSystems: ["192.168.1.100"],
        evidence: ["Port scan results", "Service configuration analysis"],
      },
      {
        id: `${Date.now()}-3`,
        title: "Open FTP Service",
        severity: "low",
        description: "FTP service detected with anonymous access enabled",
        impact: "Potential information disclosure and unauthorized file access",
        remediation: "Disable FTP service or implement proper authentication",
        affectedSystems: ["192.168.1.200"],
        evidence: ["Port scan", "Service enumeration"],
      },
    ]

    return mockFindings
  }

  const exportReport = (format: "pdf" | "html" | "json") => {
    if (!selectedReport) return

    // Simulate report export
    const reportData = {
      ...selectedReport,
      exportFormat: format,
      exportDate: new Date().toISOString(),
    }

    const blob = new Blob([JSON.stringify(reportData, null, 2)], {
      type: format === "json" ? "application/json" : "text/plain",
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `security-report-${selectedReport.id}.${format}`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const previewReport = () => {
    if (!selectedReport) return
    setPreviewDialog(true)
  }

  const shareReport = async () => {
    if (!selectedReport) return

    if (shareSettings.method === "link") {
      // Generate shareable link
      const shareLink = `${window.location.origin}/reports/shared/${selectedReport.id}?token=${btoa(Date.now().toString())}`

      try {
        await navigator.clipboard.writeText(shareLink)
        toast({
          title: "Link copied!",
          description: "Shareable link has been copied to clipboard",
        })
      } catch (err) {
        toast({
          title: "Share link generated",
          description: shareLink,
          variant: "default",
        })
      }
    } else if (shareSettings.method === "email") {
      // Simulate email sharing
      const emailBody = `${shareSettings.message}\n\nReport: ${selectedReport.title}\nClient: ${selectedReport.client}\nDate: ${selectedReport.date}\n\nAccess the full report here: ${window.location.origin}/reports/shared/${selectedReport.id}`

      const mailtoLink = `mailto:${shareSettings.email}?subject=Security Report: ${selectedReport.title}&body=${encodeURIComponent(emailBody)}`
      window.open(mailtoLink)

      toast({
        title: "Email client opened",
        description: "Report sharing email has been prepared",
      })
    }

    setShareDialog(false)
  }

  const generatePreviewHTML = (report: SecurityReport) => {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <title>${report.title}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 40px; line-height: 1.6; }
            .header { border-bottom: 2px solid #333; padding-bottom: 20px; margin-bottom: 30px; }
            .finding { border: 1px solid #ddd; margin: 20px 0; padding: 15px; border-radius: 5px; }
            .critical { border-left: 5px solid #dc2626; }
            .high { border-left: 5px solid #ea580c; }
            .medium { border-left: 5px solid #ca8a04; }
            .low { border-left: 5px solid #2563eb; }
            .badge { padding: 4px 8px; border-radius: 4px; font-size: 12px; font-weight: bold; }
            .badge-critical { background: #dc2626; color: white; }
            .badge-high { background: #ea580c; color: white; }
            .badge-medium { background: #ca8a04; color: white; }
            .badge-low { background: #2563eb; color: white; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>${report.title}</h1>
            <p><strong>Client:</strong> ${report.client}</p>
            <p><strong>Date:</strong> ${report.date}</p>
            <p><strong>Risk Score:</strong> ${report.riskScore.toFixed(1)}/10</p>
          </div>
          
          <h2>Executive Summary</h2>
          <p>${report.executiveSummary}</p>
          
          <h2>Findings (${report.findings.length})</h2>
          ${report.findings
            .map(
              (finding) => `
            <div class="finding ${finding.severity}">
              <h3>${finding.title} <span class="badge badge-${finding.severity}">${finding.severity.toUpperCase()}</span></h3>
              ${finding.cve ? `<p><strong>CVE:</strong> ${finding.cve}</p>` : ""}
              <p><strong>Description:</strong> ${finding.description}</p>
              <p><strong>Impact:</strong> ${finding.impact}</p>
              <p><strong>Remediation:</strong> ${finding.remediation}</p>
              <p><strong>Affected Systems:</strong> ${finding.affectedSystems.join(", ")}</p>
            </div>
          `,
            )
            .join("")}
          
          <h2>Recommendations</h2>
          <ul>
            ${report.recommendations.map((rec) => `<li>${rec}</li>`).join("")}
          </ul>
        </body>
      </html>
    `
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical":
        return "bg-red-600 text-white"
      case "high":
        return "bg-red-500 text-white"
      case "medium":
        return "bg-yellow-500 text-white"
      case "low":
        return "bg-blue-500 text-white"
      default:
        return "bg-gray-500 text-white"
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-500 text-white"
      case "draft":
        return "bg-yellow-500 text-white"
      case "delivered":
        return "bg-blue-500 text-white"
      default:
        return "bg-gray-500 text-white"
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-balance">Security Reports</h2>
          <p className="text-muted-foreground mt-2">Generate comprehensive security assessment reports</p>
        </div>
        <div className="flex space-x-2">
          <Dialog open={newReportDialog} onOpenChange={setNewReportDialog}>
            <DialogTrigger asChild>
              <Button>
                <FileText className="h-4 w-4 mr-2" />
                New Report
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Generate New Security Report</DialogTitle>
                <DialogDescription>Create a new security assessment report from scan results</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="title" className="text-right">
                    Title
                  </Label>
                  <Input
                    id="title"
                    value={newReportData.title}
                    onChange={(e) => setNewReportData((prev) => ({ ...prev, title: e.target.value }))}
                    placeholder="Security Assessment Report"
                    className="col-span-3"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="client" className="text-right">
                    Client
                  </Label>
                  <Input
                    id="client"
                    value={newReportData.client}
                    onChange={(e) => setNewReportData((prev) => ({ ...prev, client: e.target.value }))}
                    placeholder="Client Organization"
                    className="col-span-3"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="assessor" className="text-right">
                    Assessor
                  </Label>
                  <Input
                    id="assessor"
                    value={newReportData.assessor}
                    onChange={(e) => setNewReportData((prev) => ({ ...prev, assessor: e.target.value }))}
                    placeholder="Security Team"
                    className="col-span-3"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="scope" className="text-right">
                    Scope
                  </Label>
                  <Input
                    id="scope"
                    value={newReportData.scope}
                    onChange={(e) => setNewReportData((prev) => ({ ...prev, scope: e.target.value }))}
                    placeholder="192.168.1.0/24, Web servers"
                    className="col-span-3"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={() => generateReport()} disabled={isGenerating}>
                  {isGenerating ? "Generating..." : "Generate Report"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Report List */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Report History</CardTitle>
            <CardDescription>Previous security assessment reports</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {reports.map((report) => (
                <div
                  key={report.id}
                  className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                    selectedReport?.id === report.id ? "bg-primary/10 border-primary" : "hover:bg-muted"
                  }`}
                  onClick={() => setSelectedReport(report)}
                >
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-sm">{report.title}</h4>
                    <Badge className={getStatusColor(report.status)}>{report.status}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mb-1">{report.client}</p>
                  <p className="text-xs text-muted-foreground">{report.date}</p>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-xs text-muted-foreground">{report.findings.length} findings</span>
                    <div className="flex items-center space-x-1">
                      <TrendingUp className="h-3 w-3" />
                      <span className="text-xs font-medium">{report.riskScore.toFixed(1)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Report Details */}
        <div className="lg:col-span-2">
          {selectedReport ? (
            <Tabs defaultValue="overview" className="space-y-4">
              <div className="flex items-center justify-between">
                <TabsList>
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="findings">Findings</TabsTrigger>
                  <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
                  <TabsTrigger value="export">Export</TabsTrigger>
                </TabsList>
                <div className="flex space-x-2">
                  <Dialog open={previewDialog} onOpenChange={setPreviewDialog}>
                    <DialogTrigger asChild>
                      <Button size="sm" variant="outline" onClick={previewReport}>
                        <Eye className="h-4 w-4 mr-2" />
                        Preview
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle>Report Preview</DialogTitle>
                        <DialogDescription>Preview how the report will appear when exported</DialogDescription>
                      </DialogHeader>
                      <div className="border rounded-lg p-6 bg-white text-black">
                        <div className="border-b-2 border-gray-800 pb-4 mb-6">
                          <h1 className="text-2xl font-bold mb-2">{selectedReport.title}</h1>
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <p>
                              <strong>Client:</strong> {selectedReport.client}
                            </p>
                            <p>
                              <strong>Assessor:</strong> {selectedReport.assessor}
                            </p>
                            <p>
                              <strong>Date:</strong> {selectedReport.date}
                            </p>
                            <p>
                              <strong>Risk Score:</strong> {selectedReport.riskScore.toFixed(1)}/10
                            </p>
                          </div>
                        </div>

                        <div className="mb-6">
                          <h2 className="text-xl font-semibold mb-3">Executive Summary</h2>
                          <p className="text-gray-700">{selectedReport.executiveSummary}</p>
                        </div>

                        <div className="mb-6">
                          <h2 className="text-xl font-semibold mb-3">Findings ({selectedReport.findings.length})</h2>
                          <div className="space-y-4">
                            {selectedReport.findings.map((finding) => (
                              <div
                                key={finding.id}
                                className={`border-l-4 p-4 bg-gray-50 ${
                                  finding.severity === "critical"
                                    ? "border-red-600"
                                    : finding.severity === "high"
                                      ? "border-orange-500"
                                      : finding.severity === "medium"
                                        ? "border-yellow-500"
                                        : "border-blue-500"
                                }`}
                              >
                                <div className="flex items-center justify-between mb-2">
                                  <h3 className="font-semibold">{finding.title}</h3>
                                  <span
                                    className={`px-2 py-1 rounded text-xs font-bold ${
                                      finding.severity === "critical"
                                        ? "bg-red-600 text-white"
                                        : finding.severity === "high"
                                          ? "bg-orange-500 text-white"
                                          : finding.severity === "medium"
                                            ? "bg-yellow-500 text-white"
                                            : "bg-blue-500 text-white"
                                    }`}
                                  >
                                    {finding.severity.toUpperCase()}
                                  </span>
                                </div>
                                {finding.cve && (
                                  <p className="text-sm text-gray-600 mb-2">
                                    <strong>CVE:</strong> {finding.cve}
                                  </p>
                                )}
                                <p className="text-sm mb-2">
                                  <strong>Description:</strong> {finding.description}
                                </p>
                                <p className="text-sm mb-2">
                                  <strong>Impact:</strong> {finding.impact}
                                </p>
                                <p className="text-sm mb-2">
                                  <strong>Remediation:</strong> {finding.remediation}
                                </p>
                                <p className="text-sm">
                                  <strong>Affected Systems:</strong> {finding.affectedSystems.join(", ")}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div>
                          <h2 className="text-xl font-semibold mb-3">Recommendations</h2>
                          <ul className="list-disc list-inside space-y-2">
                            {selectedReport.recommendations.map((rec, index) => (
                              <li key={index} className="text-gray-700">
                                {rec}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                      <DialogFooter>
                        <Button
                          onClick={() => {
                            const htmlContent = generatePreviewHTML(selectedReport)
                            const blob = new Blob([htmlContent], { type: "text/html" })
                            const url = URL.createObjectURL(blob)
                            const a = document.createElement("a")
                            a.href = url
                            a.download = `${selectedReport.title}-preview.html`
                            a.click()
                            URL.revokeObjectURL(url)
                          }}
                        >
                          <Download className="h-4 w-4 mr-2" />
                          Download Preview
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>

                  <Dialog open={shareDialog} onOpenChange={setShareDialog}>
                    <DialogTrigger asChild>
                      <Button size="sm" variant="outline">
                        <Share className="h-4 w-4 mr-2" />
                        Share
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-md">
                      <DialogHeader>
                        <DialogTitle>Share Security Report</DialogTitle>
                        <DialogDescription>Choose how you want to share this report</DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="share-method">Sharing Method</Label>
                          <Select
                            value={shareSettings.method}
                            onValueChange={(value) => setShareSettings((prev) => ({ ...prev, method: value }))}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="link">
                                <div className="flex items-center space-x-2">
                                  <Link className="h-4 w-4" />
                                  <span>Shareable Link</span>
                                </div>
                              </SelectItem>
                              <SelectItem value="email">
                                <div className="flex items-center space-x-2">
                                  <Mail className="h-4 w-4" />
                                  <span>Email</span>
                                </div>
                              </SelectItem>
                              <SelectItem value="team">
                                <div className="flex items-center space-x-2">
                                  <Users className="h-4 w-4" />
                                  <span>Team Access</span>
                                </div>
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        {shareSettings.method === "email" && (
                          <>
                            <div>
                              <Label htmlFor="email">Recipient Email</Label>
                              <Input
                                id="email"
                                type="email"
                                value={shareSettings.email}
                                onChange={(e) => setShareSettings((prev) => ({ ...prev, email: e.target.value }))}
                                placeholder="recipient@example.com"
                              />
                            </div>
                            <div>
                              <Label htmlFor="message">Message (Optional)</Label>
                              <Textarea
                                id="message"
                                value={shareSettings.message}
                                onChange={(e) => setShareSettings((prev) => ({ ...prev, message: e.target.value }))}
                                placeholder="Add a personal message..."
                                rows={3}
                              />
                            </div>
                          </>
                        )}

                        {shareSettings.method === "team" && (
                          <div>
                            <Label>Team Members</Label>
                            <div className="space-y-2 mt-2">
                              <div className="flex items-center justify-between p-2 border rounded">
                                <span className="text-sm">Security Team</span>
                                <Badge variant="outline">Full Access</Badge>
                              </div>
                              <div className="flex items-center justify-between p-2 border rounded">
                                <span className="text-sm">Management</span>
                                <Badge variant="outline">View Only</Badge>
                              </div>
                            </div>
                          </div>
                        )}

                        <div className="space-y-3 border-t pt-4">
                          <div>
                            <Label htmlFor="expiry">Link Expiry</Label>
                            <Select
                              value={shareSettings.expiry}
                              onValueChange={(value) => setShareSettings((prev) => ({ ...prev, expiry: value }))}
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="1">1 day</SelectItem>
                                <SelectItem value="7">7 days</SelectItem>
                                <SelectItem value="30">30 days</SelectItem>
                                <SelectItem value="never">Never expires</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>

                          <div>
                            <Label htmlFor="password">Password Protection (Optional)</Label>
                            <Input
                              id="password"
                              type="password"
                              value={shareSettings.password}
                              onChange={(e) => setShareSettings((prev) => ({ ...prev, password: e.target.value }))}
                              placeholder="Enter password"
                            />
                          </div>

                          <div className="space-y-2">
                            <div className="flex items-center space-x-2">
                              <input
                                type="checkbox"
                                id="allowDownload"
                                checked={shareSettings.allowDownload}
                                onChange={(e) =>
                                  setShareSettings((prev) => ({ ...prev, allowDownload: e.target.checked }))
                                }
                              />
                              <Label htmlFor="allowDownload" className="text-sm">
                                Allow download
                              </Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <input
                                type="checkbox"
                                id="allowComments"
                                checked={shareSettings.allowComments}
                                onChange={(e) =>
                                  setShareSettings((prev) => ({ ...prev, allowComments: e.target.checked }))
                                }
                              />
                              <Label htmlFor="allowComments" className="text-sm">
                                Allow comments
                              </Label>
                            </div>
                          </div>
                        </div>
                      </div>
                      <DialogFooter>
                        <Button variant="outline" onClick={() => setShareDialog(false)}>
                          Cancel
                        </Button>
                        <Button onClick={shareReport}>
                          {shareSettings.method === "link" ? (
                            <>
                              <Copy className="h-4 w-4 mr-2" />
                              Copy Link
                            </>
                          ) : shareSettings.method === "email" ? (
                            <>
                              <Mail className="h-4 w-4 mr-2" />
                              Send Email
                            </>
                          ) : (
                            <>
                              <Users className="h-4 w-4 mr-2" />
                              Share with Team
                            </>
                          )}
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>

              <TabsContent value="overview" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>{selectedReport.title}</CardTitle>
                    <CardDescription>Security Assessment Report</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label className="text-sm font-medium">Client</Label>
                        <p className="text-sm text-muted-foreground">{selectedReport.client}</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium">Assessor</Label>
                        <p className="text-sm text-muted-foreground">{selectedReport.assessor}</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium">Date</Label>
                        <p className="text-sm text-muted-foreground">{selectedReport.date}</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium">Status</Label>
                        <Badge className={getStatusColor(selectedReport.status)}>{selectedReport.status}</Badge>
                      </div>
                    </div>

                    <div>
                      <Label className="text-sm font-medium">Assessment Scope</Label>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {selectedReport.scope.map((item, index) => (
                          <Badge key={index} variant="outline">
                            {item}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div>
                      <Label className="text-sm font-medium">Executive Summary</Label>
                      <p className="text-sm text-muted-foreground mt-1">{selectedReport.executiveSummary}</p>
                    </div>

                    {/* Risk Metrics */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
                      <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                          <CardTitle className="text-sm font-medium">Risk Score</CardTitle>
                          <BarChart3 className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                          <div className="text-2xl font-bold">{selectedReport.riskScore.toFixed(1)}</div>
                          <p className="text-xs text-muted-foreground">out of 10</p>
                        </CardContent>
                      </Card>

                      <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                          <CardTitle className="text-sm font-medium">Critical</CardTitle>
                          <AlertTriangle className="h-4 w-4 text-red-500" />
                        </CardHeader>
                        <CardContent>
                          <div className="text-2xl font-bold text-red-500">
                            {selectedReport.findings.filter((f) => f.severity === "critical").length}
                          </div>
                        </CardContent>
                      </Card>

                      <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                          <CardTitle className="text-sm font-medium">High</CardTitle>
                          <AlertTriangle className="h-4 w-4 text-orange-500" />
                        </CardHeader>
                        <CardContent>
                          <div className="text-2xl font-bold text-orange-500">
                            {selectedReport.findings.filter((f) => f.severity === "high").length}
                          </div>
                        </CardContent>
                      </Card>

                      <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                          <CardTitle className="text-sm font-medium">Total Findings</CardTitle>
                          <FileText className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                          <div className="text-2xl font-bold">{selectedReport.findings.length}</div>
                        </CardContent>
                      </Card>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="findings" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Security Findings</CardTitle>
                    <CardDescription>Detailed vulnerability findings and analysis</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {selectedReport.findings.map((finding) => (
                        <div
                          key={finding.id}
                          className={`border-l-4 p-4 bg-gray-50 ${
                            finding.severity === "critical"
                              ? "border-red-600"
                              : finding.severity === "high"
                                ? "border-orange-500"
                                : finding.severity === "medium"
                                  ? "border-yellow-500"
                                  : "border-blue-500"
                          }`}
                        >
                          <div className="flex items-center justify-between mb-3">
                            <h4 className="font-medium">{finding.title}</h4>
                            <Badge className={getSeverityColor(finding.severity)}>
                              {finding.severity.toUpperCase()}
                            </Badge>
                          </div>

                          {finding.cve && <p className="text-sm text-muted-foreground mb-2">CVE: {finding.cve}</p>}

                          <div className="space-y-2 text-sm">
                            <div>
                              <span className="font-medium">Description: </span>
                              {finding.description}
                            </div>
                            <div>
                              <span className="font-medium">Impact: </span>
                              {finding.impact}
                            </div>
                            <div>
                              <span className="font-medium">Remediation: </span>
                              {finding.remediation}
                            </div>
                            <div>
                              <span className="font-medium">Affected Systems: </span>
                              {finding.affectedSystems.join(", ")}
                            </div>
                          </div>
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
                    <CardDescription>Prioritized recommendations to improve security posture</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {selectedReport.recommendations.map((rec, index) => (
                        <div key={index} className="flex items-start space-x-3 p-3 bg-muted rounded-lg">
                          <CheckCircle className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                          <p className="text-sm">{rec}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="export" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Export Report</CardTitle>
                    <CardDescription>Download the security report in various formats</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <Button onClick={() => exportReport("pdf")} className="flex items-center space-x-2">
                        <Download className="h-4 w-4" />
                        <span>Export as PDF</span>
                      </Button>
                      <Button
                        onClick={() => exportReport("html")}
                        variant="outline"
                        className="flex items-center space-x-2"
                      >
                        <Download className="h-4 w-4" />
                        <span>Export as HTML</span>
                      </Button>
                      <Button
                        onClick={() => exportReport("json")}
                        variant="outline"
                        className="flex items-center space-x-2"
                      >
                        <Download className="h-4 w-4" />
                        <span>Export as JSON</span>
                      </Button>
                    </div>

                    <div className="border-t pt-4">
                      <h4 className="font-medium mb-2">Report Statistics</h4>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-muted-foreground">Total Pages: </span>
                          <span className="font-medium">12</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">File Size: </span>
                          <span className="font-medium">2.4 MB</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Last Modified: </span>
                          <span className="font-medium">{new Date().toLocaleDateString()}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Format: </span>
                          <span className="font-medium">Professional</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          ) : (
            <Card>
              <CardContent className="flex items-center justify-center h-64">
                <div className="text-center">
                  <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">Select a report to view details</p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
