'use client';

import React, { useState, useEffect } from 'react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Loader2,
  Moon,
  Sun,
  TrendingUp,
  Zap,
  Target,
  BarChart3,
} from 'lucide-react';

interface StatisticsData {
  total_incidents: number;
  validated_incidents: number;
  false_positives: number;
  validation_rate: number;
  total_faces: number;
  average_faces_per_incident: number;
  alert_type_distribution: Record<string, number>;
  validation_by_type: Record<string, { validated: number; false_positive: number }>;
  device_efficiency?: Record<string, unknown>;
}

const COLORS = [
  'oklch(0.65 0.15 280)',
  'oklch(0.7 0.12 200)',
  'oklch(0.45 0.18 100)',
  'oklch(0.75 0.14 50)',
  'oklch(0.6 0.16 30)',
];

export function ReportDashboard() {
  const [statistics, setStatistics] = useState<StatisticsData | null>(null);
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [apiUrl, setApiUrl] = useState(
    typeof window !== 'undefined' ? localStorage.getItem('apiUrl') || 'http://74.249.3.220:8000' : 'http://74.249.3.220:8000'
  );

  useEffect(() => {
    if (typeof document !== 'undefined') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      setIsDark(prefersDark);
    }
  }, []);

  const toggleDarkMode = () => {
    setIsDark(!isDark);
    if (typeof document !== 'undefined') {
      if (!isDark) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    }
  };

  const generateReport = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${apiUrl}/generate-report-and-stats/`, {
        method: 'POST',
        headers: {
          'X-API-Key': 'key',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to generate report: ${response.statusText}`);
      }

      const data = await response.json();
      setStatistics({
        total_incidents: Number(data?.statistics?.total_incidents || 0),
        validated_incidents: Number(data?.statistics?.validated_incidents || 0),
        false_positives: Number(data?.statistics?.false_positives || 0),
        validation_rate: Number(data?.statistics?.validation_rate || 0),
        total_faces: Number(data?.statistics?.total_faces || 0),
        average_faces_per_incident: Number(
          data?.statistics?.average_faces_per_incident || 0
        ),
        alert_type_distribution:
          data?.statistics?.alert_type_distribution || {},
        validation_by_type:
          data?.statistics?.validation_by_type || {},
        device_efficiency:
          data?.statistics?.device_efficiency || {},
      });
    } catch (error) {
      console.error('Error generating report:', error);
      alert('Failed to generate report. Please check your API connection.');
    } finally {
      setLoading(false);
    }
  };

  const downloadReport = async () => {
    setDownloading(true);
    try {
      const response = await fetch(`${apiUrl}/download-report/incident_report.pdf`, {
        headers: {
          'X-API-Key': 'key',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to download report');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'incident_report.pdf';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Error downloading report:', error);
      alert('Failed to download report.');
    } finally {
      setDownloading(false);
    }
  };

  const handleApiUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newUrl = e.target.value;
    setApiUrl(newUrl);
    localStorage.setItem('apiUrl', newUrl);
  };

  if (!statistics) {
    return (
      <div className={`min-h-screen transition-colors duration-300 ${isDark ? 'dark' : ''}`}>
        <div className="bg-gradient-to-br from-background to-background/95 text-foreground">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            {/* Header */}
            <div className="flex items-center justify-between mb-12">
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent mb-2">
                  Incident Report Dashboard
                </h1>
                <p className="text-muted-foreground">Generate and analyze incident verification reports</p>
              </div>
              <button
                onClick={toggleDarkMode}
                className="p-2 rounded-lg bg-card hover:bg-card/80 transition-colors border border-border"
              >
                {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>
            </div>

            {/* API Configuration */}
            <Card className="mb-8 bg-card border border-border p-6">
              <h2 className="text-lg font-semibold mb-4 text-foreground">Configuration</h2>
              <div className="space-y-3">
                <label className="block text-sm font-medium text-foreground">API Base URL</label>
                <input
                  type="text"
                  value={apiUrl}
                  onChange={handleApiUrlChange}
                  className="w-full px-4 py-2 bg-input border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                  placeholder="http://74.249.3.220:8000"
                />
              </div>
            </Card>

            {/* Action Buttons */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              <Button
                onClick={generateReport}
                disabled={loading}
                className="h-12 text-base font-semibold bg-gradient-to-r from-primary to-accent hover:shadow-lg transition-all"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Generating Report...
                  </>
                ) : (
                  <>
                    <BarChart3 className="w-4 h-4 mr-2" />
                    Generate Report & Stats
                  </>
                )}
              </Button>
              <div className="flex items-center justify-center p-4 bg-card border border-border rounded-lg">
                <p className="text-center text-muted-foreground">
                  Generate a report first to view statistics
                </p>
              </div>
            </div>

            {/* Empty State */}
            <Card className="bg-card border border-border p-12 text-center">
              <AlertCircle className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
              <h3 className="text-xl font-semibold text-foreground mb-2">No Data Yet</h3>
              <p className="text-muted-foreground">
                Click the button above to generate your first incident report and view detailed analytics.
              </p>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  const alertTypeData = Object.entries(statistics.alert_type_distribution || {}).map(([type, count]) => ({
    name: type || 'Unknown',
    value: count as number,
  }));

  const validationData = Object.entries(statistics.validation_by_type || {}).map(([type, data]) => ({
    name: type || 'Unknown',
    validated: data.validated,
    false_positive: data.false_positive,
  }));
  const totalIncidents = Number(statistics?.total_incidents || 0);
  const validatedIncidents = Number(statistics?.validated_incidents || 0);
  const falsePositives = Number(statistics?.false_positives || 0);
  const validationRate = Number(statistics?.validation_rate || 0);
  const totalFaces = Number(statistics?.total_faces || 0);
  const avgFaces = Number(statistics?.average_faces_per_incident || 0);

  const falsePositiveRate =
    totalIncidents > 0
      ? (falsePositives / totalIncidents) * 100
      : 0;

  const keyMetrics = [
    {
      label: 'Total Incidents',
      value: totalIncidents,
      icon: Target,
      color: 'from-primary to-accent',
    },
    {
      label: 'Validated',
      value: statistics.validated_incidents,
      icon: CheckCircle2,
      color: 'from-green-500 to-emerald-500',
    },
    {
      label: 'False Positives',
      value: statistics.false_positives,
      icon: AlertCircle,
      color: 'from-orange-500 to-red-500',
    },
    {
      label: 'Validation Rate',
      value: `${(validationRate * 100).toFixed(1)}%`,
      icon: TrendingUp,
      color: 'from-blue-500 to-cyan-500',
    },
    {
      label: 'Total Faces Detected',
      value: totalFaces,
      icon: Zap,
      color: 'from-purple-500 to-pink-500',
    },
    {
      label: 'Avg Faces per Incident',
      value: (statistics.average_faces_per_incident ?? 0).toFixed(2),
      icon: BarChart3,
      color: 'from-indigo-500 to-blue-500',
    },
  ];

  return (
    <div className={`min-h-screen transition-colors duration-300 ${isDark ? 'dark' : ''}`}>
      <div className="bg-gradient-to-br from-background via-background to-background/90 text-foreground">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {/* Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-12 gap-4">
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent mb-2">
                Incident Report Dashboard
              </h1>
              <p className="text-muted-foreground">Comprehensive analysis of incident verification metrics</p>
            </div>
            <div className="flex gap-3 flex-wrap">
              <button
                onClick={toggleDarkMode}
                className="p-2 rounded-lg bg-card hover:bg-card/80 transition-colors border border-border"
              >
                {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>
              <Button
                onClick={downloadReport}
                disabled={downloading}
                variant="outline"
                className="border-border hover:bg-card"
              >
                {downloading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Downloading...
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4 mr-2" />
                    Download PDF
                  </>
                )}
              </Button>
              <Button onClick={generateReport} disabled={loading} className="bg-gradient-to-r from-primary to-accent hover:shadow-lg">
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Refreshing...
                  </>
                ) : (
                  <>
                    <BarChart3 className="w-4 h-4 mr-2" />
                    Refresh
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Key Metrics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            {keyMetrics.map((metric, index) => {
              const Icon = metric.icon;
              return (
                <Card key={index} className="bg-card border border-border p-6 hover:shadow-lg transition-shadow">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-muted-foreground text-sm font-medium mb-1">{metric.label}</p>
                      <p className={`text-3xl font-bold bg-gradient-to-r ${metric.color} bg-clip-text text-transparent`}>
                        {metric.value}
                      </p>
                    </div>
                    <div className={`p-3 rounded-lg bg-gradient-to-br ${metric.color} opacity-10`}>
                      <Icon className="w-5 h-5 text-primary" />
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Validation by Type Chart */}
            {validationData.length > 0 && (
              <Card className="bg-card border border-border p-6">
                <h2 className="text-lg font-semibold text-foreground mb-4">Validation by Alert Type</h2>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart
                    data={validationData}
                    margin={{ top: 20, right: 30, left: 0, bottom: 20 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                    <XAxis
                      dataKey="name"
                      tick={{ fill: 'var(--color-foreground)', fontSize: 12 }}
                      axisLine={{ stroke: 'var(--color-border)' }}
                    />
                    <YAxis
                      tick={{ fill: 'var(--color-foreground)', fontSize: 12 }}
                      axisLine={{ stroke: 'var(--color-border)' }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--color-card)',
                        border: '1px solid var(--color-border)',
                        borderRadius: '8px',
                        color: 'var(--color-foreground)',
                      }}
                    />
                    <Legend
                      wrapperStyle={{ color: 'var(--color-foreground)' }}
                      iconType="circle"
                    />
                    <Bar dataKey="validated" fill="oklch(0.65 0.15 280)" name="Validated" />
                    <Bar dataKey="false_positive" fill="oklch(0.45 0.18 100)" name="False Positive" />
                  </BarChart>
                </ResponsiveContainer>
              </Card>
            )}

            {/* Alert Type Distribution Pie Chart */}
            {alertTypeData.length > 0 && (
              <Card className="bg-card border border-border p-6">
                <h2 className="text-lg font-semibold text-foreground mb-4">Alert Type Distribution</h2>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={alertTypeData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) =>
                        `${name}: ${(percent * 100).toFixed(0)}%`
                      }
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {alertTypeData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--color-card)',
                        border: '1px solid var(--color-border)',
                        borderRadius: '8px',
                        color: 'var(--color-foreground)',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </Card>
            )}
          </div>

          {/* Detailed Insights */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Validation Efficiency Card */}
            <Card className="bg-card border border-border p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-foreground">Validation Efficiency</h3>
                <TrendingUp className="w-5 h-5 text-primary" />
              </div>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Success Rate</p>
                  <div className="w-full bg-input rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-primary to-accent h-2 rounded-full transition-all"
                      style={{
                        width: `${(statistics.validation_rate * 100).toFixed(1)}%`,
                      }}
                    ></div>
                  </div>
                  <p className="text-sm font-semibold text-foreground mt-1">
                    {(statistics.validation_rate * 100).toFixed(1)}%
                  </p>
                </div>
                <div className="pt-2 border-t border-border">
                  <p className="text-xs text-muted-foreground">
                    {statistics.validated_incidents} validated out of{' '}
                    {totalIncidents} total incidents
                  </p>
                </div>
              </div>
            </Card>

            {/* False Positive Analysis */}
            <Card className="bg-card border border-border p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-foreground">False Positive Rate</h3>
                <AlertCircle className="w-5 h-5 text-orange-500" />
              </div>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">False Positives</p>
                  <div className="w-full bg-input rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-orange-500 to-red-500 h-2 rounded-full transition-all"
                      style={{
                        width: `${(
                          (statistics.false_positives / totalIncidents) *
                          100
                        ).toFixed(1)}%`,
                      }}
                    ></div>
                  </div>
                  <p className="text-sm font-semibold text-foreground mt-1">
                    {(
                      (statistics.false_positives / totalIncidents) *
                      100
                    ).toFixed(1)}
                    %
                  </p>
                </div>
                <div className="pt-2 border-t border-border">
                  <p className="text-xs text-muted-foreground">
                    {statistics.false_positives} false positives detected
                  </p>
                </div>
              </div>
            </Card>

            {/* Face Detection Summary */}
            <Card className="bg-card border border-border p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-foreground">Face Detection</h3>
                <Zap className="w-5 h-5 text-purple-500" />
              </div>
              <div className="space-y-4">
                <div>
                  <p className="text-2xl font-bold text-foreground mb-1">
                    {statistics.total_faces}
                  </p>
                  <p className="text-xs text-muted-foreground">Total faces detected</p>
                </div>
                <div className="pt-2 border-t border-border">
                  <p className="text-sm text-foreground">
                    Avg:{' '}
                    <span className="font-semibold">
                      {avgFaces.toFixed(2)}/incident
                    </span>
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Comprehensive biometric detection
                  </p>
                </div>
              </div>
            </Card>
          </div>

          {/* Inference Section */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="bg-gradient-to-br from-primary/5 to-accent/5 border border-primary/20 p-6">
              <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-primary" />
                System Performance
              </h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  • <strong className="text-foreground">Overall Accuracy:</strong> System maintains{' '}
                  {(statistics.validation_rate * 100).toFixed(1)}% validation accuracy
                </li>
                <li>
                  • <strong className="text-foreground">Detection Capacity:</strong> Processed{' '}
                  {statistics.total_faces} faces across {totalIncidents} incidents
                </li>
                {statistics.validation_rate > 0.85 && (
                  <li className="text-primary font-medium">
                    ✓ System performing at excellent levels
                  </li>
                )}
                {statistics.validation_rate > 0.7 && statistics.validation_rate <= 0.85 && (
                  <li className="text-accent font-medium">
                    ⚡ System performing well, monitoring recommended
                  </li>
                )}
              </ul>
            </Card>

            <Card className="bg-gradient-to-br from-orange-500/5 to-red-500/5 border border-orange-500/20 p-6">
              <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-orange-500" />
                Quality Insights
              </h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  • <strong className="text-foreground">False Positive Rate:</strong>{' '}
                  {(
                    (statistics.false_positives / totalIncidents) *
                    100
                  ).toFixed(1)}
                  % of detections were false positives
                </li>
                <li>
                  • <strong className="text-foreground">Validation Success:</strong>{' '}
                  {validatedIncidents} out of {totalIncidents}{' '}
                  detections confirmed
                </li>
                {statistics.false_positives / totalIncidents < 0.1 && (
                  <li className="text-primary font-medium">
                    ✓ Exceptionally low false positive rate
                  </li>
                )}
              </ul>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
