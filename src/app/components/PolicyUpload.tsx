import { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Upload, FileText, Check, X } from 'lucide-react';
import { Checkbox } from './ui/checkbox';

interface ComplianceRule {
  id: string;
  text: string;
  approved: boolean;
}

interface PolicyUploadProps {
  onRulesApproved: (rules: ComplianceRule[]) => void;
}

export function PolicyUpload({ onRulesApproved }: PolicyUploadProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [extractedRules, setExtractedRules] = useState<ComplianceRule[]>([]);
  const [isExtracting, setIsExtracting] = useState(false);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type === 'application/pdf') {
      setSelectedFile(file);
      setExtractedRules([]);
    }
  };

  const simulateExtraction = () => {
    setIsExtracting(true);
    // Simulate PDF extraction with realistic AML compliance rules
    setTimeout(() => {
      const rules: ComplianceRule[] = [
        {
          id: 'R001',
          text: 'Single transaction exceeds $10,000 threshold',
          approved: true,
        },
        {
          id: 'R002',
          text: 'Multiple transactions from same sender within 24 hours totaling over $15,000',
          approved: true,
        },
        {
          id: 'R003',
          text: 'Transaction involves high-risk jurisdiction',
          approved: true,
        },
        {
          id: 'R004',
          text: 'Rapid movement of funds (money layering pattern)',
          approved: true,
        },
        {
          id: 'R005',
          text: 'Unusual transaction pattern compared to account history',
          approved: true,
        },
        {
          id: 'R006',
          text: 'Transaction amount is just below reporting threshold (structuring)',
          approved: true,
        },
      ];
      setExtractedRules(rules);
      setIsExtracting(false);
    }, 2000);
  };

  const toggleRuleApproval = (ruleId: string) => {
    setExtractedRules((prev) =>
      prev.map((rule) =>
        rule.id === ruleId ? { ...rule, approved: !rule.approved } : rule
      )
    );
  };

  const handleApprove = () => {
    const approvedRules = extractedRules.filter((r) => r.approved);
    onRulesApproved(approvedRules);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          Upload Policy Document
        </CardTitle>
        <CardDescription>
          Upload an AML policy PDF to extract compliance rules
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center">
          <Upload className="h-12 w-12 mx-auto text-slate-400 mb-4" />
          <input
            type="file"
            accept=".pdf"
            onChange={handleFileSelect}
            className="hidden"
            id="pdf-upload"
          />
          <label htmlFor="pdf-upload">
            <Button variant="outline" asChild>
              <span>Select PDF File</span>
            </Button>
          </label>
          {selectedFile && (
            <div className="mt-4 flex items-center justify-center gap-2">
              <FileText className="h-4 w-4" />
              <span className="text-sm">{selectedFile.name}</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedFile(null)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>

        {selectedFile && extractedRules.length === 0 && (
          <Button onClick={simulateExtraction} disabled={isExtracting} className="w-full">
            {isExtracting ? 'Extracting Rules...' : 'Extract Compliance Rules'}
          </Button>
        )}

        {extractedRules.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-medium">Extracted Compliance Rules</h3>
              <Badge variant="secondary">{extractedRules.length} Rules</Badge>
            </div>

            <div className="space-y-2 max-h-96 overflow-y-auto">
              {extractedRules.map((rule) => (
                <div
                  key={rule.id}
                  className="flex items-start gap-3 p-3 border rounded-lg hover:bg-slate-50 transition-colors"
                >
                  <Checkbox
                    checked={rule.approved}
                    onCheckedChange={() => toggleRuleApproval(rule.id)}
                    id={`rule-${rule.id}`}
                  />
                  <label
                    htmlFor={`rule-${rule.id}`}
                    className="flex-1 cursor-pointer"
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-mono text-slate-500">
                        {rule.id}
                      </span>
                      {rule.approved && (
                        <Check className="h-3 w-3 text-green-600" />
                      )}
                    </div>
                    <p className="text-sm">{rule.text}</p>
                  </label>
                </div>
              ))}
            </div>

            <Button
              onClick={handleApprove}
              disabled={!extractedRules.some((r) => r.approved)}
              className="w-full"
            >
              Approve & Continue ({extractedRules.filter((r) => r.approved).length}{' '}
              Rules)
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
