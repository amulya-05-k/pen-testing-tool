// Security Report Generation Engine

export interface ReportTemplate {
  id: string
  name: string
  description: string
  sections: ReportSection[]
}

export interface ReportSection {
  id: string
  title: string
  type: "text" | "table" | "chart" | "findings" | "recommendations"
  content?: any
  required: boolean
}

export interface ReportData {
  metadata: {
    title: string
    client: string
    assessor: string
    date: string
    version: string
  }
  executiveSummary: string
  methodology: string
  findings: any[]
  recommendations: string[]
  appendices: any[]
}

export class SecurityReportGenerator {
  private templates: ReportTemplate[] = [
    {
      id: "standard",
      name: "Standard Security Assessment",
      description: "Comprehensive security assessment report",
      sections: [
        { id: "cover", title: "Cover Page", type: "text", required: true },
        { id: "executive", title: "Executive Summary", type: "text", required: true },
        { id: "methodology", title: "Methodology", type: "text", required: true },
        { id: "findings", title: "Security Findings", type: "findings", required: true },
        { id: "recommendations", title: "Recommendations", type: "recommendations", required: true },
        { id: "appendix", title: "Technical Appendix", type: "table", required: false },
      ],
    },
    {
      id: "executive",
      name: "Executive Summary Report",
      description: "High-level summary for executives",
      sections: [
        { id: "cover", title: "Cover Page", type: "text", required: true },
        { id: "executive", title: "Executive Summary", type: "text", required: true },
        { id: "risk-overview", title: "Risk Overview", type: "chart", required: true },
        { id: "key-recommendations", title: "Key Recommendations", type: "recommendations", required: true },
      ],
    },
  ]

  async generateReport(
    data: ReportData,
    templateId = "standard",
    format: "html" | "pdf" | "json" = "html",
  ): Promise<string> {
    const template = this.templates.find((t) => t.id === templateId)
    if (!template) {
      throw new Error(`Template ${templateId} not found`)
    }

    switch (format) {
      case "html":
        return this.generateHTMLReport(data, template)
      case "pdf":
        return this.generatePDFReport(data, template)
      case "json":
        return this.generateJSONReport(data, template)
      default:
        throw new Error(`Unsupported format: ${format}`)
    }
  }

  private generateHTMLReport(data: ReportData, template: ReportTemplate): string {
    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${data.metadata.title}</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; margin: 0; padding: 20px; }
        .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 20px; margin-bottom: 30px; }
        .section { margin-bottom: 30px; }
        .finding { border: 1px solid #ddd; padding: 15px; margin-bottom: 15px; border-radius: 5px; }
        .critical { border-left: 5px solid #dc2626; }
        .high { border-left: 5px solid #ea580c; }
        .medium { border-left: 5px solid #ca8a04; }
        .low { border-left: 5px solid #2563eb; }
        .severity { display: inline-block; padding: 2px 8px; border-radius: 3px; color: white; font-size: 12px; }
        .severity.critical { background-color: #dc2626; }
        .severity.high { background-color: #ea580c; }
        .severity.medium { background-color: #ca8a04; }
        .severity.low { background-color: #2563eb; }
        table { width: 100%; border-collapse: collapse; margin: 15px 0; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background-color: #f2f2f2; }
    </style>
</head>
<body>
    <div class="header">
        <h1>${data.metadata.title}</h1>
        <p><strong>Client:</strong> ${data.metadata.client}</p>
        <p><strong>Assessor:</strong> ${data.metadata.assessor}</p>
        <p><strong>Date:</strong> ${data.metadata.date}</p>
    </div>

    <div class="section">
        <h2>Executive Summary</h2>
        <p>${data.executiveSummary}</p>
    </div>

    <div class="section">
        <h2>Methodology</h2>
        <p>${data.methodology}</p>
    </div>

    <div class="section">
        <h2>Security Findings</h2>
        ${data.findings
          .map(
            (finding) => `
            <div class="finding ${finding.severity}">
                <h3>${finding.title} <span class="severity ${finding.severity}">${finding.severity.toUpperCase()}</span></h3>
                ${finding.cve ? `<p><strong>CVE:</strong> ${finding.cve}</p>` : ""}
                <p><strong>Description:</strong> ${finding.description}</p>
                <p><strong>Impact:</strong> ${finding.impact}</p>
                <p><strong>Remediation:</strong> ${finding.remediation}</p>
                <p><strong>Affected Systems:</strong> ${finding.affectedSystems.join(", ")}</p>
            </div>
        `,
          )
          .join("")}
    </div>

    <div class="section">
        <h2>Recommendations</h2>
        <ul>
            ${data.recommendations.map((rec) => `<li>${rec}</li>`).join("")}
        </ul>
    </div>

    <div class="section">
        <h2>Technical Summary</h2>
        <table>
            <tr>
                <th>Severity</th>
                <th>Count</th>
                <th>Percentage</th>
            </tr>
            ${this.generateSeverityTable(data.findings)}
        </table>
    </div>
</body>
</html>
    `

    return html
  }

  private generatePDFReport(data: ReportData, template: ReportTemplate): string {
    // In a real implementation, this would use a PDF generation library
    // For now, return HTML that can be converted to PDF
    return this.generateHTMLReport(data, template)
  }

  private generateJSONReport(data: ReportData, template: ReportTemplate): string {
    const report = {
      metadata: data.metadata,
      template: template.name,
      generatedAt: new Date().toISOString(),
      sections: {
        executiveSummary: data.executiveSummary,
        methodology: data.methodology,
        findings: data.findings,
        recommendations: data.recommendations,
        statistics: this.generateStatistics(data.findings),
      },
    }

    return JSON.stringify(report, null, 2)
  }

  private generateSeverityTable(findings: any[]): string {
    const severityCounts = findings.reduce(
      (acc, finding) => {
        acc[finding.severity] = (acc[finding.severity] || 0) + 1
        return acc
      },
      {} as Record<string, number>,
    )

    const total = findings.length
    const severities = ["critical", "high", "medium", "low"]

    return severities
      .map((severity) => {
        const count = severityCounts[severity] || 0
        const percentage = total > 0 ? ((count / total) * 100).toFixed(1) : "0.0"
        return `
        <tr>
            <td class="severity ${severity}">${severity.toUpperCase()}</td>
            <td>${count}</td>
            <td>${percentage}%</td>
        </tr>
      `
      })
      .join("")
  }

  private generateStatistics(findings: any[]) {
    const severityCounts = findings.reduce(
      (acc, finding) => {
        acc[finding.severity] = (acc[finding.severity] || 0) + 1
        return acc
      },
      {} as Record<string, number>,
    )

    return {
      totalFindings: findings.length,
      severityBreakdown: severityCounts,
      riskScore: this.calculateRiskScore(findings),
      affectedSystems: [...new Set(findings.flatMap((f) => f.affectedSystems))].length,
    }
  }

  private calculateRiskScore(findings: any[]): number {
    if (findings.length === 0) return 0

    const weights = { critical: 4, high: 3, medium: 2, low: 1 }
    const totalWeight = findings.reduce((sum, finding) => {
      return sum + (weights[finding.severity as keyof typeof weights] || 1)
    }, 0)

    return Math.min((totalWeight / findings.length) * 2.5, 10)
  }

  getAvailableTemplates(): ReportTemplate[] {
    return this.templates
  }

  addCustomTemplate(template: ReportTemplate): void {
    this.templates.push(template)
  }
}

// Export singleton instance
export const reportGenerator = new SecurityReportGenerator()
