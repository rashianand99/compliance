import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Separator } from './ui/separator';
import {
  ArrowLeft,
  Calendar,
  DollarSign,
  MapPin,
  AlertTriangle,
  FileText,
  Info,
} from 'lucide-react';
import type { Violation } from './ComplianceAnalysis';

interface TransactionDetailProps {
  violation: Violation;
  onBack: () => void;
}

export function TransactionDetail({ violation, onBack }: TransactionDetailProps) {
  const { transaction, violatedRule, explanation, severity } = violation;

  const getSeverityColor = (sev: string) => {
    switch (sev) {
      case 'HIGH':
        return 'text-red-600 bg-red-50 border-red-200';
      case 'MEDIUM':
        return 'text-orange-600 bg-orange-50 border-orange-200';
      default:
        return 'text-blue-600 bg-blue-50 border-blue-200';
    }
  };

  const getPolicySection = (ruleId: string) => {
    const sections: Record<string, string> = {
      R001: 'Section 3.1: Large Transaction Reporting Requirements',
      R002: 'Section 4.2: Pattern Analysis and Structuring Detection',
      R003: 'Section 5.3: High-Risk Jurisdiction Controls',
      R004: 'Section 6.1: Money Layering and Rapid Movement',
      R005: 'Section 7.4: Behavioral Analytics and Anomaly Detection',
      R006: 'Section 4.3: Structuring and Threshold Avoidance',
    };
    return sections[ruleId] || 'Section 2.0: General Compliance Requirements';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={onBack}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Results
        </Button>
      </div>

      {/* Alert Banner */}
      <div
        className={`border rounded-lg p-4 ${getSeverityColor(severity)}`}
      >
        <div className="flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 mt-0.5" />
          <div className="flex-1">
            <h3 className="font-semibold mb-1">
              {severity} Risk Violation Detected
            </h3>
            <p className="text-sm">
              This transaction has been flagged for compliance review and requires
              immediate attention from the compliance team.
            </p>
          </div>
        </div>
      </div>

      {/* Main Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Transaction Details</CardTitle>
            <CardDescription>Complete transaction information</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div>
                <p className="text-xs text-slate-500 mb-1">Transaction ID</p>
                <p className="font-mono text-sm">{transaction.transactionId}</p>
              </div>

              <Separator />

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-slate-500 mb-1">Sender Account</p>
                  <p className="font-medium">{transaction.senderAccount}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 mb-1">Receiver Account</p>
                  <p className="font-medium">{transaction.receiverAccount}</p>
                </div>
              </div>

              <Separator />

              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-slate-500" />
                  <div>
                    <p className="text-xs text-slate-500">Amount</p>
                    <p className="font-semibold text-lg">
                      ${transaction.amount.toLocaleString()}
                    </p>
                    <p className="text-xs text-slate-500">{transaction.currency}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-slate-500" />
                  <div>
                    <p className="text-xs text-slate-500">Timestamp</p>
                    <p className="font-medium">
                      {new Date(transaction.timestamp).toLocaleDateString()}
                    </p>
                    <p className="text-xs text-slate-500">
                      {new Date(transaction.timestamp).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              </div>

              <Separator />

              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-slate-500" />
                  <div>
                    <p className="text-xs text-slate-500">Sender Country</p>
                    <p className="font-medium">{transaction.senderCountry}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-slate-500" />
                  <div>
                    <p className="text-xs text-slate-500">Receiver Country</p>
                    <p className="font-medium">{transaction.receiverCountry}</p>
                  </div>
                </div>
              </div>

              <Separator />

              <div>
                <p className="text-xs text-slate-500 mb-1">Transaction Type</p>
                <Badge variant="secondary">{transaction.transactionType}</Badge>
              </div>

              {transaction.fromBank && transaction.toBank && (
                <>
                  <Separator />
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-slate-500 mb-1">From Bank</p>
                      <p className="font-medium text-sm">{transaction.fromBank}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 mb-1">To Bank</p>
                      <p className="font-medium text-sm">{transaction.toBank}</p>
                    </div>
                  </div>
                </>
              )}

              {transaction.isLaundering !== undefined && (
                <>
                  <Separator />
                  <div>
                    <p className="text-xs text-slate-500 mb-1">Laundering Indicator (Dataset Label)</p>
                    <Badge variant={transaction.isLaundering === 1 ? "destructive" : "secondary"}>
                      {transaction.isLaundering === 1 ? "Flagged in Original Dataset" : "Not Flagged in Original Dataset"}
                    </Badge>
                  </div>
                </>
              )}

              {transaction.senderRiskScore !== undefined && (
                <>
                  <Separator />
                  <div>
                    <p className="text-xs text-slate-500 mb-1">Risk Assessment Score</p>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-slate-200 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${
                            transaction.senderRiskScore > 0.7
                              ? 'bg-red-500'
                              : transaction.senderRiskScore > 0.4
                              ? 'bg-orange-500'
                              : 'bg-green-500'
                          }`}
                          style={{ width: `${transaction.senderRiskScore * 100}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium">
                        {(transaction.senderRiskScore * 100).toFixed(0)}%
                      </span>
                    </div>
                  </div>
                </>
              )}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                Violated Rule
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Badge className="mb-2">{violatedRule.id}</Badge>
                <p className="text-sm">{violatedRule.text}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Policy Reference
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm font-medium mb-2">
                {getPolicySection(violatedRule.id)}
              </p>
              <p className="text-xs text-slate-500">
                Refer to the AML Policy Document for complete requirements and
                procedures.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Info className="h-5 w-5" />
                AI-Generated Explanation
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-relaxed">{explanation}</p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Recommended Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Recommended Actions</CardTitle>
          <CardDescription>
            Suggested next steps for compliance review
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm">
            <li className="flex items-start gap-2">
              <span className="font-medium text-blue-600 mt-0.5">1.</span>
              <span>
                Conduct enhanced due diligence on both sender and receiver accounts
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-medium text-blue-600 mt-0.5">2.</span>
              <span>
                Review transaction history for similar patterns or related activities
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-medium text-blue-600 mt-0.5">3.</span>
              <span>
                Determine if a Suspicious Activity Report (SAR) filing is required
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-medium text-blue-600 mt-0.5">4.</span>
              <span>
                Document all findings and decisions in the compliance management system
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-medium text-blue-600 mt-0.5">5.</span>
              <span>
                If needed, escalate to senior compliance officer or legal department
              </span>
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}