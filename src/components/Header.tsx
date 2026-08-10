import React, { useState } from 'react';
import { Sparkles, LayoutDashboard, Receipt, Wallet, CheckSquare, Settings, DollarSign, Target, ChevronRight, ShieldCheck } from 'lucide-react';
import { UserFinancialProfile } from '../types';

interface HeaderProps {
  activeTab: 'prompt' | 'dashboard' | 'transactions' | 'accountSplit' | 'checklist' | 'admin';
  setActiveTab: (tab: 'prompt' | 'dashboard' | 'transactions' | 'accountSplit' | 'checklist' | 'admin') => void;
  userProfile: UserFinancialProfile;
  onUpdateProfile: (profile: UserFinancialProfile) => void;
  onOpenAddModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  userProfile,
  onUpdateProfile,
  onOpenAddModal,
}) => {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [tempSalary, setTempSalary] = useState((userProfile.monthlySalary / 10000).toString()); // 만원 단위
  const [tempSavingsRate, setTempSavingsRate] = useState(userProfile.targetSavingsRate.toString());

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const salaryNum = (parseFloat(tempSalary) || 260) * 10000;
    const rateNum = Math.min(100, Math.max(0, parseFloat(tempSavingsRate) || 45));

    onUpdateProfile({
      ...userProfile,
      monthlySalary: salaryNum,
      targetSavingsRate: rateNum,
    });
    setIsSettingsOpen(false);
  };

  const formattedSalary = (userProfile.monthlySalary / 10000).toLocaleString('ko-KR');

  return (
    <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-40 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Navbar Row */}
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-3">
            <div 
              onClick={() => setActiveTab('prompt')}
              className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center text-slate-950 font-bold shadow-md shadow-emerald-900/30 cursor-pointer"
            >
              <Wallet className="w-5 h-5 text-slate-950" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 
                  onClick={() => setActiveTab('prompt')}
                  className="text-lg font-bold tracking-tight text-white cursor-pointer hover:text-emerald-400 transition-colors"
                >
                  사회초년생 가계부
                </h1>
                <span className="px-2 py-0.5 text-xs font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-full">
                  AI 코치 & LocalStorage DB
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">
                월급 관리 · 통장 쪼개기 · 맞춤형 AI 금융 프롬프트 · 백엔드 통합
              </p>
            </div>
          </div>

          {/* Quick Stats & Controls */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* Admin Page Quick Access Button */}
            <button
              onClick={() => setActiveTab('admin')}
              className={`px-3 py-1.5 text-xs font-bold rounded-xl border transition-all flex items-center gap-1.5 ${
                activeTab === 'admin'
                  ? 'bg-indigo-500 text-white border-indigo-400 shadow-md shadow-indigo-500/20'
                  : 'bg-indigo-500/10 text-indigo-300 border-indigo-500/30 hover:bg-indigo-500/20'
              }`}
            >
              <ShieldCheck className="w-4 h-4 text-indigo-400" />
              <span>관리자 페이지</span>
            </button>

            {/* Quick Profile Summary Badge */}
            <div 
              onClick={() => setIsSettingsOpen(!isSettingsOpen)}
              className="cursor-pointer bg-slate-800/80 hover:bg-slate-800 border border-slate-700 rounded-xl px-3 py-1.5 flex items-center space-x-3 transition-colors"
              title="클릭하여 월급 및 저축 목표 변경"
            >
              <div className="text-right">
                <div className="text-[10px] text-slate-400 uppercase font-medium">실수령 월급</div>
                <div className="text-xs font-bold text-emerald-400">{formattedSalary} 만원</div>
              </div>
              <div className="h-6 w-px bg-slate-700 hidden sm:block" />
              <div className="text-right hidden sm:block">
                <div className="text-[10px] text-slate-400 uppercase font-medium">목표 저축률</div>
                <div className="text-xs font-bold text-teal-400">{userProfile.targetSavingsRate}%</div>
              </div>
              <Settings className="w-4 h-4 text-slate-400 hover:text-white transition-colors" />
            </div>

            {/* Quick Add Expense Button */}
            <button
              onClick={onOpenAddModal}
              className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold px-3 py-2 text-xs sm:text-sm rounded-xl transition-all shadow-md shadow-emerald-500/20 flex items-center gap-1.5 active:scale-95"
            >
              <span className="text-base font-bold leading-none">+</span>
              <span className="hidden sm:inline">거래 작성</span>
              <span className="sm:hidden">작성</span>
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <nav className="flex space-x-1 sm:space-x-2 border-t border-slate-800/60 overflow-x-auto py-2 scrollbar-none">
          <button
            onClick={() => setActiveTab('prompt')}
            className={`flex items-center gap-2 px-3 py-2 text-xs sm:text-sm font-medium rounded-lg whitespace-nowrap transition-all ${
              activeTab === 'prompt'
                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Sparkles className="w-4 h-4 text-emerald-400 animate-pulse" />
            <span>AI 프롬프트 & 코치</span>
            <span className="bg-emerald-500 text-slate-950 text-[10px] font-bold px-1.5 py-0.2 rounded-full">
              HOT
            </span>
          </button>

          <button
            onClick={() => setActiveTab('dashboard')}
            className={`flex items-center gap-2 px-3 py-2 text-xs sm:text-sm font-medium rounded-lg whitespace-nowrap transition-all ${
              activeTab === 'dashboard'
                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>대시보드 & 예산</span>
          </button>

          <button
            onClick={() => setActiveTab('transactions')}
            className={`flex items-center gap-2 px-3 py-2 text-xs sm:text-sm font-medium rounded-lg whitespace-nowrap transition-all ${
              activeTab === 'transactions'
                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Receipt className="w-4 h-4" />
            <span>거래 내역 & 영수증</span>
          </button>

          <button
            onClick={() => setActiveTab('accountSplit')}
            className={`flex items-center gap-2 px-3 py-2 text-xs sm:text-sm font-medium rounded-lg whitespace-nowrap transition-all ${
              activeTab === 'accountSplit'
                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Wallet className="w-4 h-4" />
            <span>통장 쪼개기</span>
          </button>

          <button
            onClick={() => setActiveTab('checklist')}
            className={`flex items-center gap-2 px-3 py-2 text-xs sm:text-sm font-medium rounded-lg whitespace-nowrap transition-all ${
              activeTab === 'checklist'
                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <CheckSquare className="w-4 h-4" />
            <span>사회초년생 체크리스트</span>
          </button>

          <button
            onClick={() => setActiveTab('admin')}
            className={`flex items-center gap-2 px-3 py-2 text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap transition-all ${
              activeTab === 'admin'
                ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40'
                : 'text-indigo-400 hover:text-indigo-200 hover:bg-indigo-500/10'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-indigo-400" />
            <span>관리자 센터</span>
          </button>
        </nav>
      </div>

      {/* Settings Modal Popover */}
      {isSettingsOpen && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-md p-6 text-slate-100 shadow-2xl relative">
            <h3 className="text-lg font-bold text-white mb-1 flex items-center gap-2">
              <Settings className="w-5 h-5 text-emerald-400" />
              월급 & 저축 목표 설정
            </h3>
            <p className="text-xs text-slate-400 mb-5">
              실수령액과 목표 저축률을 설정하면 통장 쪼개기 비율 및 AI 코치가 이에 맞춰 조언합니다.
            </p>

            <form onSubmit={handleSaveSettings} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  월 실수령액 (만원)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    value={tempSalary}
                    onChange={(e) => setTempSalary(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
                    placeholder="예: 260"
                    required
                  />
                  <span className="absolute right-3 top-2.5 text-xs text-slate-400">만원</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  목표 저축률 (%)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={tempSavingsRate}
                    onChange={(e) => setTempSavingsRate(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
                    placeholder="예: 45"
                    required
                  />
                  <span className="absolute right-3 top-2.5 text-xs text-slate-400">%</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  추천: 사회 초년생 권장 저축률은 <strong className="text-emerald-400">40% ~ 50%</strong>입니다.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsSettingsOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-white transition-colors"
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold rounded-xl transition-all"
                >
                  저장하기
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </header>
  );
};
