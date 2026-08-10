import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { PromptStudio } from './components/PromptStudio';
import { Dashboard } from './components/Dashboard';
import { TransactionLedger } from './components/TransactionLedger';
import { AccountSplitter } from './components/AccountSplitter';
import { Checklist } from './components/Checklist';
import { AdminPanel } from './components/AdminPanel';
import { AddTransactionModal } from './components/AddTransactionModal';

import { Transaction, UserFinancialProfile } from './types';
import { 
  getStoredTransactions, 
  saveStoredTransactions, 
  getStoredProfile, 
  saveStoredProfile,
  addStoredLog 
} from './utils/storage';

export default function App() {
  const [activeTab, setActiveTab] = useState<'prompt' | 'dashboard' | 'transactions' | 'accountSplit' | 'checklist' | 'admin'>('prompt');

  // Load from localStorage
  const [userProfile, setUserProfile] = useState<UserFinancialProfile>(() => getStoredProfile());
  const [transactions, setTransactions] = useState<Transaction[]>(() => getStoredTransactions());

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Sync state with LocalStorage
  const handleReloadData = () => {
    setTransactions(getStoredTransactions());
    setUserProfile(getStoredProfile());
  };

  useEffect(() => {
    saveStoredProfile(userProfile);
  }, [userProfile]);

  useEffect(() => {
    saveStoredTransactions(transactions);
  }, [transactions]);

  // Add Transaction
  const handleAddTransaction = (newTxData: Omit<Transaction, 'id'>) => {
    const newTx: Transaction = {
      ...newTxData,
      id: `tx-${Date.now()}`,
    };
    const updated = [newTx, ...transactions];
    setTransactions(updated);
    saveStoredTransactions(updated);
    addStoredLog(`거래 내역 추가: ${newTx.title} (${newTx.amount.toLocaleString()}원)`);
  };

  // Delete Transaction
  const handleDeleteTransaction = (id: string) => {
    if (window.confirm('이 거래 내역을 삭제하시겠습니까?')) {
      const target = transactions.find((t) => t.id === id);
      const updated = transactions.filter((t) => t.id !== id);
      setTransactions(updated);
      saveStoredTransactions(updated);
      if (target) {
        addStoredLog(`거래 내역 삭제: ${target.title}`);
      }
    }
  };

  // Send Prompt to Coach helper
  const handleSendToCoach = (promptText: string) => {
    setActiveTab('prompt');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased selection:bg-emerald-500 selection:text-slate-950">
      {/* Header with Nav Tabs & Settings */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        userProfile={userProfile}
        onUpdateProfile={setUserProfile}
        onOpenAddModal={() => setIsAddModalOpen(true)}
      />

      {/* Main Content Body */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {activeTab === 'prompt' && (
          <PromptStudio userProfile={userProfile} transactions={transactions} />
        )}

        {activeTab === 'dashboard' && (
          <Dashboard
            transactions={transactions}
            userProfile={userProfile}
            onNavigateToLedger={() => setActiveTab('transactions')}
            onNavigateToSplitter={() => setActiveTab('accountSplit')}
            onNavigateToAdmin={() => setActiveTab('admin')}
          />
        )}

        {activeTab === 'transactions' && (
          <TransactionLedger
            transactions={transactions}
            onDeleteTransaction={handleDeleteTransaction}
            onOpenAddModal={() => setIsAddModalOpen(true)}
          />
        )}

        {activeTab === 'accountSplit' && (
          <AccountSplitter
            userProfile={userProfile}
            onSendToCoach={handleSendToCoach}
          />
        )}

        {activeTab === 'checklist' && (
          <Checklist onSendToCoach={handleSendToCoach} />
        )}

        {activeTab === 'admin' && (
          <AdminPanel
            onRefreshData={handleReloadData}
            onSendToCoach={handleSendToCoach}
          />
        )}
      </main>

      {/* Quick Add Transaction Modal */}
      <AddTransactionModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddTransaction={handleAddTransaction}
      />
    </div>
  );
}

