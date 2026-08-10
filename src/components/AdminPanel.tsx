import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, Server, Database, Plus, Trash2, RefreshCw, Bell, AlertTriangle, FileText, CheckCircle2, Cpu, Activity, BarChart2
} from 'lucide-react';
import { PromptTemplate, Transaction } from '../types';
import { 
  getStoredTransactions, 
  getStoredProfile, 
  getStoredPrompts, 
  saveStoredPrompts, 
  getStoredNotice, 
  saveStoredNotice, 
  getStoredLogs, 
  addStoredLog, 
  resetAllData 
} from '../utils/storage';

interface AdminPanelProps {
  onRefreshData: () => void;
  onSendToCoach: (promptText: string) => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ onRefreshData, onSendToCoach }) => {
  const [stats, setStats] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  // New Prompt Form
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('통장쪼개기');
  const [newDescription, setNewDescription] = useState('');
  const [newPromptText, setNewPromptText] = useState('');
  const [newBadge, setNewBadge] = useState('관리자 추천');

  // System Notice Form
  const [noticeText, setNoticeText] = useState('');

  const loadLocalAdminStats = () => {
    setIsLoading(true);
    const txs = getStoredTransactions();
    const profile = getStoredProfile();
    const prompts = getStoredPrompts();
    const notice = getStoredNotice();
    const logs = getStoredLogs();

    const totalIncome = txs
      .filter((t) => t.type === 'INCOME')
      .reduce((sum, t) => sum + t.amount, 0);
    const totalExpense = txs
      .filter((t) => t.type === 'EXPENSE')
      .reduce((sum, t) => sum + t.amount, 0);

    setStats({
      totalTransactionsCount: txs.length,
      totalIncome,
      totalExpense,
      promptsCount: prompts.length,
      userProfile: profile,
      systemNotice: notice,
      logs: logs,
    });
    setNoticeText(notice);
    setIsLoading(false);
  };

  useEffect(() => {
    loadLocalAdminStats();
  }, []);

  // Handle Add Prompt by Admin
  const handleAddPrompt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newPromptText.trim()) {
      alert('제목과 프롬프트 질문을 입력하세요.');
      return;
    }

    const currentPrompts = getStoredPrompts();
    const newPrompt: PromptTemplate = {
      id: `prompt-${Date.now()}`,
      title: newTitle,
      category: newCategory,
      description: newDescription || '관리자가 추가한 AI 추천 질문 프롬프트입니다.',
      promptText: newPromptText,
      badge: newBadge || '관리자 추천',
    };

    const updated = [newPrompt, ...currentPrompts];
    saveStoredPrompts(updated);
    addStoredLog(`신규 AI 프롬프트 템플릿 등록: ${newTitle}`);

    alert('신규 AI 프롬프트 템플릿이 LocalStorage에 등록되었습니다!');
    setNewTitle('');
    setNewDescription('');
    setNewPromptText('');
    loadLocalAdminStats();
    onRefreshData();
  };

  // Update System Notice
  const handleSaveNotice = (e: React.FormEvent) => {
    e.preventDefault();
    saveStoredNotice(noticeText);
    addStoredLog('시스템 공지사항 수정 저장');
    alert('공지사항이 수정되었습니다.');
    loadLocalAdminStats();
  };

  // Reset Data
  const handleResetData = () => {
    if (window.confirm('로컬 가계부 거래 데이터 및 설정을 샘플 데이터로 리셋하시겠습니까?')) {
      resetAllData();
      alert('가계부 데이터가 리셋되었습니다.');
      loadLocalAdminStats();
      onRefreshData();
    }
  };

  const formatKRW = (num: number) => {
    return new Intl.NumberFormat('ko-KR').format(num || 0) + '원';
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Admin Title Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border border-slate-700 rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold mb-3">
            <ShieldCheck className="w-3.5 h-3.5" />
            시스템 가계부 관리자 센터 (LocalStorage DB)
          </div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight">
            로컬 스토리지 데이터 관리 및 AI 프롬프트 템플릿 배포
          </h2>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">
            별도의 서버 통신 없이 브라우저 LocalStorage에 안전하게 보관되는 데이터, 공지사항, AI 프롬프트를 제어합니다.
          </p>
        </div>

        <button
          onClick={loadLocalAdminStats}
          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded-xl text-xs font-semibold text-slate-200 transition-colors flex items-center gap-2 shrink-0"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          <span>로컬 데이터 새로고침</span>
        </button>
      </div>

      {/* 1. Stats Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-400">저장소 가동 상태</span>
            <Server className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-lg font-bold text-emerald-400 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            CLIENT LOCALSTORAGE
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            오프라인 안전 저장 모드
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-400">총 기록된 거래 건수</span>
            <Database className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-black text-white">
            {stats?.totalTransactionsCount || 0} 건
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            브라우저 로컬 저장소 실시간 동기화
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-400">로컬 집계 총 수입</span>
            <BarChart2 className="w-4 h-4 text-teal-400" />
          </div>
          <div className="text-lg font-extrabold text-emerald-400">
            {formatKRW(stats?.totalIncome)}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            지출: {formatKRW(stats?.totalExpense)}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-400">등록된 AI 프롬프트</span>
            <Cpu className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-white">
            {stats?.promptsCount || 0} 개
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            유저 라이브러리에 즉시 반영
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Admin Add New Prompt Form (7 Cols) */}
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm space-y-5">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Plus className="w-5 h-5 text-emerald-400" />
              신규 추천 AI 금융 프롬프트 등록
            </h3>
            <span className="text-xs text-slate-400">유저 페이지에 실시간 게시</span>
          </div>

          <form onSubmit={handleAddPrompt} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  프롬프트 제목
                </label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="예: 2026 연말정산 대비 세액공제 카드 세팅"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  카테고리
                </label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                >
                  <option value="통장쪼개기">통장쪼개기</option>
                  <option value="지출절약">지출절약</option>
                  <option value="절세/연말정산">절세/연말정산</option>
                  <option value="청년정책">청년정책</option>
                  <option value="비상금/저축">비상금/저축</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                효과 / 설명 요약
              </label>
              <input
                type="text"
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                placeholder="예: 신용카드와 체크카드 30% 소득공제율을 최적으로 조합하는 프롬프트"
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                AI 질문 문장 본문 (Prompt Text)
              </label>
              <textarea
                value={newPromptText}
                onChange={(e) => setNewPromptText(e.target.value)}
                rows={3}
                placeholder="사회 초년생이고 실수령액은 260만원이야..."
                className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-xs text-white font-mono focus:outline-none focus:border-emerald-500"
                required
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <input
                type="text"
                value={newBadge}
                onChange={(e) => setNewBadge(e.target.value)}
                placeholder="태그 배지 (예: 관리자 추천)"
                className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-300 w-40"
              />

              <button
                type="submit"
                className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold rounded-xl transition-all shadow-md shadow-emerald-500/20"
              >
                프롬프트 등록 및 배포
              </button>
            </div>
          </form>
        </div>

        {/* Right Column: System Notice & Maintenance (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* System Notice Box */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm">
            <h3 className="text-base font-bold text-white mb-3 flex items-center gap-2">
              <Bell className="w-5 h-5 text-amber-400" />
              시스템 공지사항 관리
            </h3>

            <form onSubmit={handleSaveNotice} className="space-y-3">
              <textarea
                value={noticeText}
                onChange={(e) => setNoticeText(e.target.value)}
                rows={3}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-emerald-500"
                placeholder="전체 유저에게 보여줄 상단 공지사항 텍스트"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl transition-all"
                >
                  공지 변경 적용
                </button>
              </div>
            </form>
          </div>

          {/* Database Reset Option */}
          <div className="bg-slate-900 border border-red-500/30 rounded-2xl p-6 shadow-sm">
            <h3 className="text-base font-bold text-red-400 mb-2 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-400" />
              백엔드 가계부 데이터 초기화
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              테스트용 가계부 수입/지출 거래 내역을 초기 샘플 데이터로 복원합니다.
            </p>
            <button
              onClick={handleResetData}
              className="w-full py-2.5 bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 text-red-300 font-semibold text-xs rounded-xl transition-colors"
            >
              가계부 거래 데이터 시드 리셋
            </button>
          </div>
        </div>
      </div>

      {/* Backend Audit Logs Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm">
        <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
          <Activity className="w-5 h-5 text-teal-400" />
          서버 작업 감사 로그 (Audit Logs)
        </h3>

        <div className="bg-slate-950 rounded-xl border border-slate-800/80 p-4 font-mono text-xs text-slate-300 space-y-2 max-h-60 overflow-y-auto">
          {stats?.logs?.length > 0 ? (
            stats.logs.map((log: any) => (
              <div key={log.id} className="flex items-start justify-between border-b border-slate-800/50 pb-1.5">
                <span className="text-emerald-400">[{new Date(log.timestamp).toLocaleTimeString()}]</span>
                <span className="flex-1 ml-3 text-slate-200">{log.message}</span>
              </div>
            ))
          ) : (
            <div className="text-slate-500 text-center py-2">기록된 작업 로그가 없습니다.</div>
          )}
        </div>
      </div>
    </div>
  );
};
