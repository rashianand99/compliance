import { useState, useEffect } from 'react';
import { LoginScreen } from './components/LoginScreen';
import { PolicyUpload } from './components/PolicyUpload';
import { DatasetUpload, type Transaction } from './components/DatasetUpload';
import { ComplianceAnalysis, type Violation } from './components/ComplianceAnalysis';
import { ResultsDashboard } from './components/ResultsDashboard';
import { TransactionDetail } from './components/TransactionDetail';
import { generateComplianceReport } from './components/ReportGenerator';
import { Button } from './components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Card } from './components/ui/card';
import { ShieldCheck, LogOut, Home, FileText, Database, PlayCircle } from 'lucide-react';
import { toast } from 'sonner';
import { Toaster } from './components/ui/sonner';

interface ComplianceRule {
  id: string;
  text: string;
  approved: boolean;
}

interface DatasetSummary {
  totalTransactions: number;
  dateRange: {
    start: string;
    end: string;
  };
  uniqueAccounts: number;
  totalVolume: number;
}

type WorkflowStep = 'login' | 'upload' | 'analysis' | 'results' | 'detail';

interface AppState {
  currentUser: string | null;
  complianceRules: ComplianceRule[];
  transactions: Transaction[];
  datasetSummary: DatasetSummary | null;
  violations: Violation[];
  selectedViolation: Violation | null;
  workflowStep: WorkflowStep;
}

export default function App() {
  const [state, setState] = useState<AppState>({
    currentUser: null,
    complianceRules: [],
    transactions: [],
    datasetSummary: null,
    violations: [],
    selectedViolation: null,
    workflowStep: 'login',
  });

  // Load state from localStorage on mount
  useEffect(() => {
    const savedState = localStorage.getItem('amlAppState');
    if (savedState) {
      try {
        const parsed = JSON.parse(savedState);
        setState(parsed);
      } catch (err) {
        console.error('Failed to load saved state:', err);
      }
    }
  }, []);

  // Save state to localStorage
  useEffect(() => {
    if (state.currentUser) {
      localStorage.setItem('amlAppState', JSON.stringify(state));
    }
  }, [state]);

  const handleLogin = (username: string) => {
    setState((prev) => ({
      ...prev,
      currentUser: username,
      workflowStep: 'upload',
    }));
    toast.success('Successfully logged in');
  };

  const handleLogout = () => {
    localStorage.removeItem('amlAppState');
    setState({
      currentUser: null,
      complianceRules: [],
      transactions: [],
      datasetSummary: null,
      violations: [],
      selectedViolation: null,
      workflowStep: 'login',
    });
    toast.info('Logged out successfully');
  };

  const handleRulesApproved = (rules: ComplianceRule[]) => {
    setState((prev) => ({
      ...prev,
      complianceRules: rules,
    }));
    toast.success(`${rules.length} compliance rules approved`);
  };

  const handleDatasetUploaded = (transactions: Transaction[], summary: DatasetSummary) => {
    setState((prev) => ({
      ...prev,
      transactions,
      datasetSummary: summary,
    }));
    toast.success(`${transactions.length} transactions loaded successfully`);
  };

  const handleAnalysisComplete = (violations: Violation[]) => {
    setState((prev) => ({
      ...prev,
      violations,
      workflowStep: 'results',
    }));
    toast.success(`Analysis complete: ${violations.length} violations detected`);
  };

  const handleViewTransaction = (violation: Violation) => {
    setState((prev) => ({
      ...prev,
      selectedViolation: violation,
      workflowStep: 'detail',
    }));
  };

  const handleBackToResults = () => {
    setState((prev) => ({
      ...prev,
      selectedViolation: null,
      workflowStep: 'results',
    }));
  };

  const handleGenerateReport = () => {
    try {
      generateComplianceReport({
        violations: state.violations,
        totalTransactions: state.datasetSummary?.totalTransactions || 0,
        generatedBy: state.currentUser || 'Unknown',
        generatedAt: new Date(),
      });
      toast.success('Compliance report generated successfully');
    } catch (err) {
      toast.error('Failed to generate report');
      console.error('Report generation error:', err);
    }
  };

  const handleResetWorkflow = () => {
    setState((prev) => ({
      ...prev,
      complianceRules: [],
      transactions: [],
      datasetSummary: null,
      violations: [],
      selectedViolation: null,
      workflowStep: 'upload',
    }));
    toast.info('Workflow reset - ready for new analysis');
  };

  // Show login screen if not authenticated
  if (!state.currentUser) {
    return (
      <>
        <LoginScreen onLogin={handleLogin} />
        <Toaster />
      </>
    );
  }

  // Show transaction detail view
  if (state.workflowStep === 'detail' && state.selectedViolation) {
    return (
      <>
        <div className="min-h-screen bg-slate-50">
          <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
            <div className="container mx-auto px-6 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-600 rounded-lg">
                    <ShieldCheck className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h1 className="text-xl font-semibold">AML Compliance Portal</h1>
                    <p className="text-xs text-slate-500">Transaction Investigation</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-slate-600">{state.currentUser}</span>
                  <Button variant="ghost" size="sm" onClick={handleLogout}>
                    <LogOut className="h-4 w-4 mr-2" />
                    Logout
                  </Button>
                </div>
              </div>
            </div>
          </header>

          <main className="container mx-auto px-6 py-8">
            <TransactionDetail
              violation={state.selectedViolation}
              onBack={handleBackToResults}
            />
          </main>
        </div>
        <Toaster />
      </>
    );
  }

  // Show results dashboard
  if (state.workflowStep === 'results' && state.violations.length > 0) {
    return (
      <>
        <div className="min-h-screen bg-slate-50">
          <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
            <div className="container mx-auto px-6 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-600 rounded-lg">
                    <ShieldCheck className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h1 className="text-xl font-semibold">AML Compliance Portal</h1>
                    <p className="text-xs text-slate-500">Analysis Results</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <Button variant="outline" size="sm" onClick={handleResetWorkflow}>
                    <Home className="h-4 w-4 mr-2" />
                    New Analysis
                  </Button>
                  <span className="text-sm text-slate-600">{state.currentUser}</span>
                  <Button variant="ghost" size="sm" onClick={handleLogout}>
                    <LogOut className="h-4 w-4 mr-2" />
                    Logout
                  </Button>
                </div>
              </div>
            </div>
          </header>

          <main className="container mx-auto px-6 py-8">
            <ResultsDashboard
              violations={state.violations}
              totalTransactions={state.datasetSummary?.totalTransactions || 0}
              onViewTransaction={handleViewTransaction}
              onGenerateReport={handleGenerateReport}
            />
          </main>
        </div>
        <Toaster />
      </>
    );
  }

  // Main dashboard with workflow tabs
  return (
    <>
      <div className="min-h-screen bg-slate-50">
        <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
          <div className="container mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-600 rounded-lg">
                  <ShieldCheck className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-semibold">AML Compliance Portal</h1>
                  <p className="text-xs text-slate-500">
                    Data Policy Compliance Agent - IBM AML Dataset
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-sm text-slate-600">{state.currentUser}</span>
                <Button variant="ghost" size="sm" onClick={handleLogout}>
                  <LogOut className="h-4 w-4 mr-2" />
                  Logout
                </Button>
              </div>
            </div>
          </div>
        </header>

        <main className="container mx-auto px-6 py-8">
          <Card className="p-6">
            <Tabs defaultValue="policy" className="space-y-6">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="policy" className="gap-2">
                  <FileText className="h-4 w-4" />
                  Policy Upload
                </TabsTrigger>
                <TabsTrigger
                  value="dataset"
                  disabled={state.complianceRules.length === 0}
                  className="gap-2"
                >
                  <Database className="h-4 w-4" />
                  Dataset Upload
                </TabsTrigger>
                <TabsTrigger
                  value="analysis"
                  disabled={
                    state.complianceRules.length === 0 || state.transactions.length === 0
                  }
                  className="gap-2"
                >
                  <PlayCircle className="h-4 w-4" />
                  Run Analysis
                </TabsTrigger>
              </TabsList>

              <TabsContent value="policy" className="space-y-4">
                <div className="mb-4">
                  <h2 className="text-lg font-semibold mb-1">Step 1: Upload Policy Document</h2>
                  <p className="text-sm text-slate-500">
                    Upload your AML policy PDF to extract compliance rules automatically.
                  </p>
                </div>
                <PolicyUpload onRulesApproved={handleRulesApproved} />
                {state.complianceRules.length > 0 && (
                  <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                    <p className="text-sm text-green-800">
                      ✓ {state.complianceRules.length} compliance rules approved. You can now
                      proceed to upload the transaction dataset.
                    </p>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="dataset" className="space-y-4">
                <div className="mb-4">
                  <h2 className="text-lg font-semibold mb-1">
                    Step 2: Upload Transaction Dataset
                  </h2>
                  <p className="text-sm text-slate-500">
                    Upload the IBM AML transaction dataset in CSV format.
                  </p>
                </div>
                <DatasetUpload onDatasetUploaded={handleDatasetUploaded} />
                {state.datasetSummary && (
                  <div className="p-4 bg-green-50 border border-green-200 rounded-lg space-y-2">
                    <p className="text-sm font-medium text-green-800">
                      ✓ Dataset uploaded successfully
                    </p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-slate-600">Transactions:</span>{' '}
                        <span className="font-medium">
                          {state.datasetSummary.totalTransactions.toLocaleString()}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-600">Accounts:</span>{' '}
                        <span className="font-medium">
                          {state.datasetSummary.uniqueAccounts}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-600">Date Range:</span>{' '}
                        <span className="font-medium">
                          {state.datasetSummary.dateRange.start} to{' '}
                          {state.datasetSummary.dateRange.end}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-600">Total Volume:</span>{' '}
                        <span className="font-medium">
                          ${state.datasetSummary.totalVolume.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="analysis" className="space-y-4">
                <div className="mb-4">
                  <h2 className="text-lg font-semibold mb-1">Step 3: Run Compliance Analysis</h2>
                  <p className="text-sm text-slate-500">
                    Apply the approved compliance rules to detect violations in the transaction
                    dataset.
                  </p>
                </div>
                <ComplianceAnalysis
                  transactions={state.transactions}
                  rules={state.complianceRules}
                  onAnalysisComplete={handleAnalysisComplete}
                />
              </TabsContent>
            </Tabs>
          </Card>
        </main>
      </div>
      <Toaster />
    </>
  );
}
