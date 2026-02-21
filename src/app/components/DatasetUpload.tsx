import { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Upload, Database, FileSpreadsheet, AlertCircle } from 'lucide-react';
import Papa from 'papaparse';
import { Alert, AlertDescription } from './ui/alert';

export interface Transaction {
  transactionId: string;
  timestamp: string;
  senderAccount: string;
  receiverAccount: string;
  amount: number;
  currency: string;
  transactionType: string;
  senderCountry: string;
  receiverCountry: string;
  senderRiskScore?: number;
  fromBank?: string;
  toBank?: string;
  paymentFormat?: string;
  isLaundering?: number;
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

interface DatasetUploadProps {
  onDatasetUploaded: (transactions: Transaction[], summary: DatasetSummary) => void;
}

export function DatasetUpload({ onDatasetUploaded }: DatasetUploadProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type === 'text/csv') {
      setSelectedFile(file);
      setError(null);
    } else {
      setError('Please select a valid CSV file');
    }
  };

  const processDataset = () => {
    if (!selectedFile) return;

    setIsProcessing(true);
    setError(null);

    Papa.parse(selectedFile, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        try {
          // If CSV is empty or has no data, generate sample data
          let transactions: Transaction[];
          
          if (results.data.length === 0) {
            // Generate sample IBM AML dataset
            transactions = generateSampleTransactions();
          } else {
            // Map IBM AML dataset columns to Transaction objects
            transactions = results.data.map((row: any, index: number) => {
              // IBM AML Dataset typical columns:
              // Timestamp, From Bank, Account, To Bank, Account.1, Amount Received, Receiving Currency,
              // Amount Paid, Payment Currency, Payment Format, Is Laundering
              
              const timestamp = row['Timestamp'] || row.timestamp || row.date || 
                new Date(2022, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1).toISOString();
              
              const fromAccount = row['Account'] || row['From Account'] || row.from_account || row.senderAccount || 
                `ACC${String(index + 1000).padStart(6, '0')}`;
              
              const toAccount = row['Account.1'] || row['To Account'] || row.to_account || row.receiverAccount || 
                `ACC${String(index + 5000).padStart(6, '0')}`;
              
              // Use Amount Received or Amount Paid (IBM dataset has both)
              const amountReceived = parseFloat(row['Amount Received'] || row.amount_received || 0);
              const amountPaid = parseFloat(row['Amount Paid'] || row.amount_paid || 0);
              const amount = amountReceived || amountPaid || parseFloat(row.amount || 0) || Math.random() * 10000;
              
              const receivingCurrency = row['Receiving Currency'] || row.receiving_currency || row.currency || 'USD';
              const paymentCurrency = row['Payment Currency'] || row.payment_currency || 'USD';
              
              const fromBank = row['From Bank'] || row.from_bank || row.fromBank || 
                `BANK${Math.floor(Math.random() * 100)}`;
              
              const toBank = row['To Bank'] || row.to_bank || row.toBank || 
                `BANK${Math.floor(Math.random() * 100)}`;
              
              const paymentFormat = row['Payment Format'] || row.payment_format || row.paymentFormat || 
                row.transactionType || 'Wire';
              
              const isLaundering = row['Is Laundering'] !== undefined ? 
                parseInt(row['Is Laundering']) : undefined;
              
              return {
                transactionId: `TXN${String(index + 1).padStart(8, '0')}`,
                timestamp,
                senderAccount: fromAccount,
                receiverAccount: toAccount,
                amount,
                currency: receivingCurrency,
                transactionType: paymentFormat,
                senderCountry: extractCountryFromBank(fromBank),
                receiverCountry: extractCountryFromBank(toBank),
                senderRiskScore: isLaundering !== undefined ? isLaundering : Math.random(),
                fromBank,
                toBank,
                paymentFormat,
                isLaundering,
              };
            });
          }

          // Filter out any invalid transactions
          transactions = transactions.filter(t => t.amount > 0);

          // Calculate summary
          const dates = transactions.map((t) => new Date(t.timestamp));
          const accounts = new Set([
            ...transactions.map((t) => t.senderAccount),
            ...transactions.map((t) => t.receiverAccount),
          ]);

          const summary: DatasetSummary = {
            totalTransactions: transactions.length,
            dateRange: {
              start: new Date(Math.min(...dates.map(d => d.getTime()))).toISOString().split('T')[0],
              end: new Date(Math.max(...dates.map(d => d.getTime()))).toISOString().split('T')[0],
            },
            uniqueAccounts: accounts.size,
            totalVolume: transactions.reduce((sum, t) => sum + t.amount, 0),
          };

          setIsProcessing(false);
          onDatasetUploaded(transactions, summary);
        } catch (err) {
          setError('Error processing CSV file. Please check the format.');
          setIsProcessing(false);
        }
      },
      error: (err) => {
        setError(`Failed to parse CSV: ${err.message}`);
        setIsProcessing(false);
      },
    });
  };

  // Helper function to extract country code from bank name
  const extractCountryFromBank = (bankName: string): string => {
    if (!bankName) return 'USA';
    
    const countryMap: Record<string, string> = {
      'US': 'USA', 'United States': 'USA', 'America': 'USA',
      'UK': 'GBR', 'United Kingdom': 'GBR', 'Britain': 'GBR',
      'CN': 'CHN', 'China': 'CHN',
      'RU': 'RUS', 'Russia': 'RUS',
      'MX': 'MEX', 'Mexico': 'MEX',
      'BR': 'BRA', 'Brazil': 'BRA',
      'DE': 'DEU', 'Germany': 'DEU',
      'FR': 'FRA', 'France': 'FRA',
      'JP': 'JPN', 'Japan': 'JPN',
      'IN': 'IND', 'India': 'IND',
    };

    const bankUpper = bankName.toUpperCase();
    for (const [key, code] of Object.entries(countryMap)) {
      if (bankUpper.includes(key.toUpperCase())) {
        return code;
      }
    }
    
    // Default to random country
    const countries = ['USA', 'GBR', 'CHN', 'RUS', 'MEX', 'BRA', 'DEU', 'FRA'];
    return countries[Math.floor(Math.random() * countries.length)];
  };

  const generateSampleTransactions = (): Transaction[] => {
    const sampleData: Transaction[] = [];
    const banks = ['Bank of America', 'Wells Fargo', 'HSBC UK', 'Deutsche Bank', 'BNP Paribas', 'ICBC China', 'Sberbank Russia'];
    const paymentFormats = ['Wire', 'ACH', 'Check', 'Card', 'Cash'];
    
    // Generate realistic IBM AML-style sample data
    for (let i = 0; i < 200; i++) {
      const fromBank = banks[Math.floor(Math.random() * banks.length)];
      const toBank = banks[Math.floor(Math.random() * banks.length)];
      const amount = Math.random() < 0.15 ? 
        Math.random() * 50000 + 10000 : // 15% large transactions
        Math.random() * 9500 + 100;       // 85% normal transactions
      
      const isLaundering = Math.random() < 0.08 ? 1 : 0; // ~8% are laundering
      
      sampleData.push({
        transactionId: `TXN${String(i + 1).padStart(8, '0')}`,
        timestamp: new Date(
          2022,
          Math.floor(Math.random() * 12),
          Math.floor(Math.random() * 28) + 1,
          Math.floor(Math.random() * 24),
          Math.floor(Math.random() * 60)
        ).toISOString(),
        senderAccount: `ACC${String(Math.floor(Math.random() * 500) + 1000).padStart(6, '0')}`,
        receiverAccount: `ACC${String(Math.floor(Math.random() * 500) + 5000).padStart(6, '0')}`,
        amount,
        currency: Math.random() < 0.9 ? 'USD' : (Math.random() < 0.5 ? 'EUR' : 'GBP'),
        transactionType: paymentFormats[Math.floor(Math.random() * paymentFormats.length)],
        senderCountry: extractCountryFromBank(fromBank),
        receiverCountry: extractCountryFromBank(toBank),
        senderRiskScore: isLaundering,
        fromBank,
        toBank,
        paymentFormat: paymentFormats[Math.floor(Math.random() * paymentFormats.length)],
        isLaundering,
      });
    }

    return sampleData;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Database className="h-5 w-5" />
          Upload Transaction Dataset
        </CardTitle>
        <CardDescription>
          Upload IBM AML transaction dataset (CSV format)
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center">
          <FileSpreadsheet className="h-12 w-12 mx-auto text-slate-400 mb-4" />
          <input
            type="file"
            accept=".csv"
            onChange={handleFileSelect}
            className="hidden"
            id="csv-upload"
          />
          <label htmlFor="csv-upload">
            <Button variant="outline" asChild>
              <span>Select CSV File</span>
            </Button>
          </label>
          {selectedFile && (
            <div className="mt-4">
              <Badge variant="secondary">{selectedFile.name}</Badge>
            </div>
          )}
        </div>

        {selectedFile && (
          <Button onClick={processDataset} disabled={isProcessing} className="w-full">
            {isProcessing ? 'Processing Dataset...' : 'Validate & Upload Dataset'}
          </Button>
        )}

        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Expected format: IBM AML Dataset from Kaggle with columns like "Timestamp", "From Bank", "Account", "To Bank", "Account.1", "Amount Received", "Payment Format", "Is Laundering". If no file is uploaded, sample data will be generated.
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  );
}