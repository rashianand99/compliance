import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Progress } from './ui/progress';
import { CheckCircle2, Play, Loader2 } from 'lucide-react';
import type { Transaction } from './DatasetUpload';

interface ComplianceRule {
  id: string;
  text: string;
  approved: boolean;
}

export interface Violation {
  transactionId: string;
  transaction: Transaction;
  violatedRule: ComplianceRule;
  explanation: string;
  severity: 'HIGH' | 'MEDIUM' | 'LOW';
}

interface ComplianceAnalysisProps {
  transactions: Transaction[];
  rules: ComplianceRule[];
  onAnalysisComplete: (violations: Violation[]) => void;
}

export function ComplianceAnalysis({
  transactions,
  rules,
  onAnalysisComplete,
}: ComplianceAnalysisProps) {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState('');

  const analyzeTransactions = () => {
    setIsAnalyzing(true);
    setProgress(0);
    setCurrentStep('Initializing analysis...');

    // Simulate analysis process
    const steps = [
      { progress: 20, step: 'Loading compliance rules...' },
      { progress: 40, step: 'Scanning transactions...' },
      { progress: 60, step: 'Applying rule patterns...' },
      { progress: 80, step: 'Identifying violations...' },
      { progress: 100, step: 'Generating report...' },
    ];

    let currentStepIndex = 0;

    const interval = setInterval(() => {
      if (currentStepIndex < steps.length) {
        setProgress(steps[currentStepIndex].progress);
        setCurrentStep(steps[currentStepIndex].step);
        currentStepIndex++;
      } else {
        clearInterval(interval);
        performAnalysis();
      }
    }, 800);
  };

  const performAnalysis = () => {
    const violations: Violation[] = [];
    const highRiskCountries = ['RUS', 'CHN', 'MEX'];

    // Group transactions by sender for pattern detection
    const transactionsBySender = new Map<string, Transaction[]>();
    transactions.forEach((txn) => {
      const senderTxns = transactionsBySender.get(txn.senderAccount) || [];
      senderTxns.push(txn);
      transactionsBySender.set(txn.senderAccount, senderTxns);
    });

    transactions.forEach((txn) => {
      // R001: Single transaction exceeds $10,000
      const rule1 = rules.find((r) => r.id === 'R001');
      if (rule1 && txn.amount > 10000) {
        violations.push({
          transactionId: txn.transactionId,
          transaction: txn,
          violatedRule: rule1,
          explanation: `Transaction amount of $${txn.amount.toLocaleString()} exceeds the $10,000 reporting threshold mandated by the Bank Secrecy Act.`,
          severity: 'HIGH',
        });
      }

      // R002: Multiple transactions within 24 hours > $15,000
      const rule2 = rules.find((r) => r.id === 'R002');
      if (rule2) {
        const senderTxns = transactionsBySender.get(txn.senderAccount) || [];
        const txnDate = new Date(txn.timestamp);
        const within24h = senderTxns.filter((t) => {
          const diff = Math.abs(new Date(t.timestamp).getTime() - txnDate.getTime());
          return diff <= 24 * 60 * 60 * 1000;
        });
        const total = within24h.reduce((sum, t) => sum + t.amount, 0);
        if (within24h.length > 2 && total > 15000) {
          violations.push({
            transactionId: txn.transactionId,
            transaction: txn,
            violatedRule: rule2,
            explanation: `Account ${txn.senderAccount} made ${within24h.length} transactions totaling $${total.toLocaleString()} within 24 hours, suggesting potential structuring activity.`,
            severity: 'HIGH',
          });
        }
      }

      // R003: High-risk jurisdiction
      const rule3 = rules.find((r) => r.id === 'R003');
      if (
        rule3 &&
        (highRiskCountries.includes(txn.senderCountry) ||
          highRiskCountries.includes(txn.receiverCountry))
      ) {
        violations.push({
          transactionId: txn.transactionId,
          transaction: txn,
          violatedRule: rule3,
          explanation: `Transaction involves high-risk jurisdiction (${txn.senderCountry} → ${txn.receiverCountry}), requiring enhanced due diligence per Section 5.3 of AML policy.`,
          severity: 'MEDIUM',
        });
      }

      // R004: Rapid movement (simplified detection)
      const rule4 = rules.find((r) => r.id === 'R004');
      if (rule4 && txn.amount > 5000) {
        const senderTxns = transactionsBySender.get(txn.senderAccount) || [];
        if (senderTxns.length > 5) {
          violations.push({
            transactionId: txn.transactionId,
            transaction: txn,
            violatedRule: rule4,
            explanation: `Account ${txn.senderAccount} shows rapid fund movement pattern with ${senderTxns.length} transactions, indicating possible money layering.`,
            severity: 'MEDIUM',
          });
        }
      }

      // R006: Structuring (just below $10k threshold)
      const rule6 = rules.find((r) => r.id === 'R006');
      if (rule6 && txn.amount >= 9000 && txn.amount < 10000) {
        violations.push({
          transactionId: txn.transactionId,
          transaction: txn,
          violatedRule: rule6,
          explanation: `Transaction amount of $${txn.amount.toLocaleString()} is suspiciously close to the $10,000 reporting threshold, potentially indicating structuring to avoid CTR filing.`,
          severity: 'HIGH',
        });
      }
    });

    setTimeout(() => {
      setIsAnalyzing(false);
      onAnalysisComplete(violations);
    }, 1000);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5" />
          Run Compliance Analysis
        </CardTitle>
        <CardDescription>
          Apply {rules.length} compliance rules to {transactions.length} transactions
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {!isAnalyzing && progress === 0 && (
          <div className="text-center py-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-100 mb-4">
              <Play className="h-8 w-8 text-blue-600" />
            </div>
            <h3 className="font-medium mb-2">Ready to Analyze</h3>
            <p className="text-sm text-slate-500 mb-6">
              Click below to start the compliance analysis process
            </p>
            <Button onClick={analyzeTransactions} size="lg">
              Start Analysis
            </Button>
          </div>
        )}

        {isAnalyzing && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
              <span className="text-sm font-medium">{currentStep}</span>
            </div>
            <Progress value={progress} />
            <p className="text-xs text-slate-500 text-center">
              Analyzing {transactions.length} transactions against {rules.length} compliance
              rules...
            </p>
          </div>
        )}

        {!isAnalyzing && progress === 100 && (
          <div className="text-center py-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 mb-4">
              <CheckCircle2 className="h-8 w-8 text-green-600" />
            </div>
            <h3 className="font-medium mb-2">Analysis Complete</h3>
            <p className="text-sm text-slate-500">
              Redirecting to results dashboard...
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
