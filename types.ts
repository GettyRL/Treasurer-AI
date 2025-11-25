export interface BankAccount {
  id: string;
  name: string;
  bank: string;
  currency: string;
  balance: number;
  type: 'Checking' | 'Savings' | 'MMF';
  interestRate: number;
}

export interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  currency: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
  isThinking?: boolean;
}

export interface ScenarioResult {
  summary: string;
  impactScore: number;
  recommendations: string[];
  groundingUrls?: string[];
}

export enum AppView {
  DASHBOARD = 'DASHBOARD',
  SCENARIO = 'SCENARIO',
  CHAT = 'CHAT',
  DOCUMENTS = 'DOCUMENTS',
}

export interface AgentAlert {
  id: string;
  type: 'opportunity' | 'warning';
  title: string;
  description: string;
  actionLabel: string;
  potentialGain?: string;
}