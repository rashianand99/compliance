import { useMemo, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './ui/table';
import {
  AlertTriangle,
  TrendingUp,
  FileText,
  Download,
  Eye,
  ArrowUpDown,
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import type { Violation } from './ComplianceAnalysis';

interface ResultsDashboardProps {
  violations: Violation[];
  totalTransactions: number;
  onViewTransaction: (violation: Violation) => void;
  onGenerateReport: () => void;
}

export function ResultsDashboard({
  violations,
  totalTransactions,
  onViewTransaction,
  onGenerateReport,
}: ResultsDashboardProps) {
  const [sortField, setSortField] = useState<'amount' | 'timestamp'>('timestamp');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  // Calculate statistics
  const stats = useMemo(() => {
    const violationPercentage = ((violations.length / totalTransactions) * 100).toFixed(2);
    
    const ruleFrequency = violations.reduce((acc, v) => {
      acc[v.violatedRule.id] = (acc[v.violatedRule.id] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const mostViolatedRule = Object.entries(ruleFrequency).sort(
      ([, a], [, b]) => b - a
    )[0];

    const severityCounts = violations.reduce(
      (acc, v) => {
        acc[v.severity]++;
        return acc;
      },
      { HIGH: 0, MEDIUM: 0, LOW: 0 }
    );

    // Check if dataset had "Is Laundering" labels
    const hasLaunderingLabels = violations.some(v => v.transaction.isLaundering !== undefined);
    const launderingFlagged = violations.filter(v => v.transaction.isLaundering === 1).length;

    return {
      violationPercentage,
      mostViolatedRule: mostViolatedRule
        ? { id: mostViolatedRule[0], count: mostViolatedRule[1] }
        : null,
      ruleFrequency,
      severityCounts,
      hasLaunderingLabels,
      launderingFlagged,
    };
  }, [violations, totalTransactions]);

  // Prepare chart data
  const ruleChartData = Object.entries(stats.ruleFrequency).map(([rule, count]) => ({
    rule,
    count,
  }));

  const severityChartData = [
    { name: 'High', value: stats.severityCounts.HIGH, color: '#ef4444' },
    { name: 'Medium', value: stats.severityCounts.MEDIUM, color: '#f59e0b' },
    { name: 'Low', value: stats.severityCounts.LOW, color: '#3b82f6' },
  ];

  // Sort violations
  const sortedViolations = useMemo(() => {
    return [...violations].sort((a, b) => {
      let comparison = 0;
      if (sortField === 'amount') {
        comparison = a.transaction.amount - b.transaction.amount;
      } else {
        comparison =
          new Date(a.transaction.timestamp).getTime() -
          new Date(b.transaction.timestamp).getTime();
      }
      return sortDirection === 'asc' ? comparison : -comparison;
    });
  }, [violations, sortField, sortDirection]);

  const toggleSort = (field: 'amount' | 'timestamp') => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'HIGH':
        return <Badge variant="destructive">High Risk</Badge>;
      case 'MEDIUM':
        return <Badge className="bg-orange-500 hover:bg-orange-600">Medium</Badge>;
      default:
        return <Badge variant="secondary">Low</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold">Compliance Analysis Results</h2>
          <p className="text-sm text-slate-500 mt-1">
            Analysis completed on {new Date().toLocaleDateString()}
          </p>
        </div>
        <Button onClick={onGenerateReport} className="gap-2">
          <Download className="h-4 w-4" />
          Export Report
        </Button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Transactions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold">{totalTransactions.toLocaleString()}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Violations</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold text-red-600">
              {violations.length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Violation Rate</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold">{stats.violationPercentage}%</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Most Violated Rule</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold">
              {stats.mostViolatedRule?.id || 'N/A'}
            </div>
            {stats.mostViolatedRule && (
              <p className="text-xs text-slate-500 mt-1">
                {stats.mostViolatedRule.count} violations
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* IBM Dataset Label Comparison */}
      {stats.hasLaunderingLabels && (
        <Card className="bg-blue-50 border-blue-200">
          <CardHeader>
            <CardTitle className="text-base">IBM Dataset Label Comparison</CardTitle>
            <CardDescription>
              The uploaded dataset contains "Is Laundering" labels from the original IBM AML dataset
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div className="bg-white p-3 rounded border">
                <p className="text-slate-600 mb-1">Flagged by Dataset Labels</p>
                <p className="text-2xl font-semibold text-red-600">
                  {stats.launderingFlagged}
                </p>
              </div>
              <div className="bg-white p-3 rounded border">
                <p className="text-slate-600 mb-1">Detected by Our Rules</p>
                <p className="text-2xl font-semibold text-blue-600">
                  {violations.length}
                </p>
              </div>
              <div className="bg-white p-3 rounded border">
                <p className="text-slate-600 mb-1">Detection Approach</p>
                <p className="text-sm">
                  Rule-based analysis using AML compliance patterns
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Violations by Rule</CardTitle>
            <CardDescription>Distribution of violations across compliance rules</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={ruleChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="rule" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Severity Distribution</CardTitle>
            <CardDescription>Breakdown of violations by severity level</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={severityChartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry) => `${entry.name}: ${entry.value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {severityChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Violations Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            Flagged Transactions
          </CardTitle>
          <CardDescription>
            Detailed view of all transactions that violated compliance rules
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Transaction ID</TableHead>
                  <TableHead>Sender Account</TableHead>
                  <TableHead>Receiver Account</TableHead>
                  <TableHead>
                    <button
                      onClick={() => toggleSort('amount')}
                      className="flex items-center gap-1 hover:text-slate-900"
                    >
                      Amount
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </TableHead>
                  <TableHead>Violated Rule</TableHead>
                  <TableHead>Severity</TableHead>
                  <TableHead>
                    <button
                      onClick={() => toggleSort('timestamp')}
                      className="flex items-center gap-1 hover:text-slate-900"
                    >
                      Timestamp
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedViolations.map((violation) => (
                  <TableRow key={violation.transactionId}>
                    <TableCell className="font-mono text-xs">
                      {violation.transactionId}
                    </TableCell>
                    <TableCell>{violation.transaction.senderAccount}</TableCell>
                    <TableCell>{violation.transaction.receiverAccount}</TableCell>
                    <TableCell>
                      ${violation.transaction.amount.toLocaleString()}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{violation.violatedRule.id}</Badge>
                    </TableCell>
                    <TableCell>{getSeverityBadge(violation.severity)}</TableCell>
                    <TableCell className="text-xs">
                      {new Date(violation.transaction.timestamp).toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onViewTransaction(violation)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}