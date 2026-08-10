export type TransactionType = 'INCOME' | 'EXPENSE';

export type CategoryType = 
  | '식비/카페'
  | '대중교통/차량'
  | '주거/공과금'
  | '통신비'
  | '문화/구독'
  | '쇼핑/의류'
  | '경조사/모임'
  | '자기계발/건강'
  | '월급'
  | '부수입'
  | '저축/투자'
  | '기타 지출';

export type PaymentMethod = '체크카드' | '신용카드' | '계좌이체' | '현금' | '카카오페이' | '네이버페이';

export interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: TransactionType;
  category: CategoryType;
  paymentMethod: PaymentMethod;
  date: string; // YYYY-MM-DD
  memo?: string;
  accountId?: string; // 통장 쪼개기 연결 ID
}

export interface AccountSplit {
  id: string;
  name: string;
  type: 'PAYCHECK' | 'FIXED' | 'VARIABLE' | 'SAVINGS';
  targetPercentage: number; // e.g. 50%
  description: string;
  recommendedAccountType: string;
  bankColor: string;
}

export interface PromptTemplate {
  id: string;
  title: string;
  category: '통장쪼개기' | '지출절약' | '절세/연말정산' | '청년정책' | '비상금/저축';
  description: string;
  promptText: string;
  badge: string;
}

export interface ChecklistItem {
  id: string;
  title: string;
  description: string;
  category: '통장관리' | '절세/혜택' | '비상금' | '보험/신용';
  completed: boolean;
  tipLinkText?: string;
  tipPrompt?: string;
}

export interface CoachMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

export interface UserFinancialProfile {
  monthlySalary: number; // 원
  paycheckDay: number; // 1~31일
  targetSavingsRate: number; // e.g. 50%
  fixedExpenseGoal: number; // 원
  variableExpenseGoal: number; // 원
}
