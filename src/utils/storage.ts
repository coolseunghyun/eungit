import { Transaction, UserFinancialProfile, PromptTemplate } from '../types';
import { INITIAL_TRANSACTIONS, INITIAL_USER_PROFILE, INITIAL_PROMPT_TEMPLATES } from '../data/initialData';

const KEYS = {
  TRANSACTIONS: 'society_newcomer_transactions',
  PROFILE: 'society_newcomer_profile',
  PROMPTS: 'society_newcomer_prompts',
  NOTICE: 'society_newcomer_notice',
  LOGS: 'society_newcomer_logs',
};

export interface AuditLog {
  id: string;
  message: string;
  timestamp: string;
}

// Default Notice
const DEFAULT_NOTICE = "📢 [공지] 로컬 스토리지 기반 가계부 시스템이 가동 중입니다. 별도 서버 없이 브라우저에 안전하게 저장됩니다.";

// 1. Transactions
export const getStoredTransactions = (): Transaction[] => {
  try {
    const data = localStorage.getItem(KEYS.TRANSACTIONS);
    return data ? JSON.parse(data) : INITIAL_TRANSACTIONS;
  } catch (e) {
    return INITIAL_TRANSACTIONS;
  }
};

export const saveStoredTransactions = (txs: Transaction[]): void => {
  try {
    localStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify(txs));
  } catch (e) {
    console.error('Failed to save transactions to localStorage', e);
  }
};

// 2. Profile
export const getStoredProfile = (): UserFinancialProfile => {
  try {
    const data = localStorage.getItem(KEYS.PROFILE);
    return data ? JSON.parse(data) : INITIAL_USER_PROFILE;
  } catch (e) {
    return INITIAL_USER_PROFILE;
  }
};

export const saveStoredProfile = (profile: UserFinancialProfile): void => {
  try {
    localStorage.setItem(KEYS.PROFILE, JSON.stringify(profile));
  } catch (e) {
    console.error('Failed to save profile to localStorage', e);
  }
};

// 3. Prompts
export const getStoredPrompts = (): PromptTemplate[] => {
  try {
    const data = localStorage.getItem(KEYS.PROMPTS);
    return data ? JSON.parse(data) : INITIAL_PROMPT_TEMPLATES;
  } catch (e) {
    return INITIAL_PROMPT_TEMPLATES;
  }
};

export const saveStoredPrompts = (prompts: PromptTemplate[]): void => {
  try {
    localStorage.setItem(KEYS.PROMPTS, JSON.stringify(prompts));
  } catch (e) {
    console.error('Failed to save prompts to localStorage', e);
  }
};

// 4. System Notice
export const getStoredNotice = (): string => {
  try {
    return localStorage.getItem(KEYS.NOTICE) || DEFAULT_NOTICE;
  } catch (e) {
    return DEFAULT_NOTICE;
  }
};

export const saveStoredNotice = (notice: string): void => {
  try {
    localStorage.setItem(KEYS.NOTICE, notice);
  } catch (e) {
    console.error('Failed to save notice to localStorage', e);
  }
};

// 5. System Logs
export const getStoredLogs = (): AuditLog[] => {
  try {
    const data = localStorage.getItem(KEYS.LOGS);
    if (data) return JSON.parse(data);
  } catch (e) {}

  return [
    { id: 'log-1', message: '브라우저 LocalStorage 데이터베이스 초기화 완료', timestamp: new Date().toISOString() },
    { id: 'log-2', message: '오프라인 클라이언트 전용 AI 가계부 코칭 시스템 준비 완료', timestamp: new Date().toISOString() },
  ];
};

export const addStoredLog = (message: string): AuditLog[] => {
  const current = getStoredLogs();
  const newLog: AuditLog = {
    id: `log-${Date.now()}`,
    message,
    timestamp: new Date().toISOString(),
  };
  const updated = [newLog, ...current].slice(0, 30);
  try {
    localStorage.setItem(KEYS.LOGS, JSON.stringify(updated));
  } catch (e) {}
  return updated;
};

// Reset all
export const resetAllData = (): void => {
  try {
    localStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify(INITIAL_TRANSACTIONS));
    localStorage.setItem(KEYS.PROFILE, JSON.stringify(INITIAL_USER_PROFILE));
    localStorage.setItem(KEYS.PROMPTS, JSON.stringify(INITIAL_PROMPT_TEMPLATES));
    localStorage.setItem(KEYS.NOTICE, DEFAULT_NOTICE);
    addStoredLog('관리자에 의한 LocalStorage 가계부 시드 데이터 리셋');
  } catch (e) {}
};
