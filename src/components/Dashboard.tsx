import React from 'react';
import { 
  TrendingUp, TrendingDown, PiggyBank, DollarSign, Wallet, AlertCircle, CheckCircle2, ArrowUpRight, ArrowDownRight, PieChart as PieIcon, BarChart3, ShieldCheck
} from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend } from 'recharts';
import { Transaction, UserFinancialProfile } from '../types';

interface DashboardProps {
  transactions: Transaction[];
  userProfile: UserFinancialProfile;
  onNavigateToLedger: () => void;
  onNavigateToSplitter: () => void;
  onNavigateToAdmin?: () => void;
}

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4', '#64748b', '#f97316'];

export const Dashboard: React.FC<DashboardProps> = ({
  transactions,
  userProfile,
  onNavigateToLedger,
  onNavigateToSplitter,
  onNavigateToAdmin,
}) => {
  // Calculations
  const totalIncome = transactions
    .filter((t) => t.type === 'INCOME')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = transactions
    .filter((t) => t.type === 'EXPENSE')
    .reduce((sum, t) => sum + t.amount, 0);

  // Separate savings transfers from general expenses if logged as expense under '저축/투자'
  const savingsExpense = transactions
    .filter((t) => t.category === '저축/투자')
    .reduce((sum, t) => sum + t.amount, 0);

  const actualLivingExpense = totalExpense - savingsExpense;

  const netRemaining = totalIncome - totalExpense;

  // Actual Savings Rate Calculation
  // Total Savings = Savings Category + Net Remaining (if positive)
  const totalSaved = savingsExpense + Math.max(0, netRemaining);
  const actualSavingsRate = totalIncome > 0 ? Math.round((totalSaved / totalIncome) * 100) : 0;

  // Category Pie Chart Data
  const categoryMap: { [key: string]: number } = {};
  transactions
    .filter((t) => t.type === 'EXPENSE' && t.category !== '저축/투자')
    .forEach((t) => {
      categoryMap[t.category] = (categoryMap[t.category] || 0) + t.amount;
    });

  const categoryPieData = Object.keys(categoryMap).map((cat) => ({
    name: cat,
    value: categoryMap[cat],
  }));

  // Daily Expense Bar Chart Data
  const dailyMap: { [key: string]: number } = {};
  transactions
    .filter((t) => t.type === 'EXPENSE')
    .forEach((t) => {
      const day = t.date.slice(8, 10) + '일';
      dailyMap[day] = (dailyMap[day] || 0) + t.amount;
    });

  const dailyBarData = Object.keys(dailyMap)
    .sort()
    .map((day) => ({
      day,
      지출: dailyMap[day],
    }));

  // Format KRW
  const formatKRW = (num: number) => {
    return new Intl.NumberFormat('ko-KR').format(num) + '원';
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Admin Fast Track Banner */}
      <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-indigo-950 border border-indigo-500/30 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400 shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-sm font-bold text-white">백엔드 시스템 & 관리자 센터</h4>
              <span className="px-2 py-0.5 text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-full">
                ADMIN READY
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              백엔드 Express API 상태 모니터링, 추천 프롬프트 추가, 공지사항 및 데이터 관리를 수행하세요.
            </p>
          </div>
        </div>

        {onNavigateToAdmin && (
          <button
            onClick={onNavigateToAdmin}
            className="px-4 py-2 bg-indigo-500 hover:bg-indigo-400 text-slate-950 font-bold text-xs rounded-xl shadow-md shadow-indigo-500/20 transition-all shrink-0 active:scale-95 flex items-center gap-1.5"
          >
            <span>관리자 페이지 바로가기</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        )}
      </div>
      {/* 1. Main Stat Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Salary / Income */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-400">이번 달 총 수입</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl font-extrabold text-white mb-1">
            {formatKRW(totalIncome || userProfile.monthlySalary)}
          </div>
          <div className="text-[11px] text-slate-400">
            기준 월급: {(userProfile.monthlySalary / 10000).toLocaleString()}만원
          </div>
        </div>

        {/* Card 2: Total Expense */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-400">총 지출 (저축 포함)</span>
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <ArrowDownRight className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl font-extrabold text-white mb-1">
            {formatKRW(totalExpense)}
          </div>
          <div className="text-[11px] text-slate-400">
            순 순수 소비: {formatKRW(actualLivingExpense)}
          </div>
        </div>

        {/* Card 3: Total Saved */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-400">이번 달 저축액</span>
            <div className="w-8 h-8 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-400">
              <PiggyBank className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl font-extrabold text-emerald-400 mb-1">
            {formatKRW(totalSaved)}
          </div>
          <div className="text-[11px] text-slate-400">
            적금/비상금 및 잔액 포함
          </div>
        </div>

        {/* Card 4: Savings Rate Gauge */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-400">저축률</span>
            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
              actualSavingsRate >= userProfile.targetSavingsRate
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
            }`}>
              목표 {userProfile.targetSavingsRate}%
            </span>
          </div>

          <div className="flex items-baseline gap-2 mb-2">
            <span className="text-2xl font-black text-white">{actualSavingsRate}%</span>
            <span className="text-xs text-slate-400">달성 중</span>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-500 ${
                actualSavingsRate >= userProfile.targetSavingsRate ? 'bg-emerald-400' : 'bg-amber-400'
              }`}
              style={{ width: `${Math.min(100, actualSavingsRate)}%` }}
            />
          </div>
        </div>
      </div>

      {/* 2. Budget Alert Banner */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0 mt-0.5">
            {actualSavingsRate >= userProfile.targetSavingsRate ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            ) : (
              <AlertCircle className="w-5 h-5 text-amber-400" />
            )}
          </div>
          <div>
            <h4 className="text-sm font-bold text-white mb-0.5">
              {actualSavingsRate >= userProfile.targetSavingsRate
                ? '🎉 훌륭합니다! 목표 저축률을 달성 중입니다.'
                : '💡 저축률 향상을 위한 통장 쪼개기가 필요합니다.'}
            </h4>
            <p className="text-xs text-slate-400">
              {actualSavingsRate >= userProfile.targetSavingsRate
                ? `목표 저축률 ${userProfile.targetSavingsRate}%를 초과했습니다. 남은 변동 예산을 비상금 CMA 통장으로 옮겨두세요.`
                : `현재 저축률이 ${actualSavingsRate}%로 목표(${userProfile.targetSavingsRate}%)보다 낮습니다. AI 코치에게 지출 줄이기 팁을 물어보세요!`}
            </p>
          </div>
        </div>

        <button
          onClick={onNavigateToSplitter}
          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200 rounded-xl whitespace-nowrap transition-colors"
        >
          통장 쪼개기 비율 조정
        </button>
      </div>

      {/* 3. Visual Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Chart 1: Category Expense Pie Chart (6 Cols) */}
        <div className="lg:col-span-6 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <PieIcon className="w-4 h-4 text-emerald-400" />
              카테고리별 지출 비중
            </h3>
            <span className="text-xs text-slate-400">순 소비 기준</span>
          </div>

          {categoryPieData.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {categoryPieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: any) => formatKRW(Number(value))}
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                  />
                  <Legend
                    formatter={(value: string) => <span className="text-slate-300 text-xs">{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-xs text-slate-500">
              지출 데이터가 없습니다.
            </div>
          )}
        </div>

        {/* Chart 2: Daily Expense Bar Chart (6 Cols) */}
        <div className="lg:col-span-6 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-teal-400" />
              일자별 지출 추이
            </h3>
            <span className="text-xs text-slate-400">8월 데이터</span>
          </div>

          {dailyBarData.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailyBarData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="day" stroke="#64748b" fontSize={11} />
                  <YAxis stroke="#64748b" fontSize={11} tickFormatter={(v) => `${v / 10000}만`} />
                  <Tooltip
                    formatter={(value: any) => formatKRW(Number(value))}
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                  />
                  <Bar dataKey="지출" fill="#10b981" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-xs text-slate-500">
              일자별 지출 기록이 없습니다.
            </div>
          )}
        </div>
      </div>

      {/* 4. Recent Transactions Preview Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-white">최근 거래 내역</h3>
            <p className="text-xs text-slate-400">가장 최근 입력된 수입 및 지출 기록입니다.</p>
          </div>
          <button
            onClick={onNavigateToLedger}
            className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition-colors"
          >
            전체 내역 보기 &rarr;
          </button>
        </div>

        <div className="divide-y divide-slate-800">
          {transactions.slice(0, 5).map((t) => (
            <div key={t.id} className="py-3 flex items-center justify-between text-xs">
              <div className="flex items-center gap-3">
                <span className={`w-2 h-2 rounded-full ${t.type === 'INCOME' ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                <div>
                  <div className="font-bold text-white text-sm">{t.title}</div>
                  <div className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5">
                    <span>{t.date}</span>
                    <span>•</span>
                    <span className="text-slate-300">{t.category}</span>
                    <span>•</span>
                    <span>{t.paymentMethod}</span>
                  </div>
                </div>
              </div>

              <div className={`font-bold text-sm ${t.type === 'INCOME' ? 'text-emerald-400' : 'text-slate-100'}`}>
                {t.type === 'INCOME' ? '+' : '-'}{formatKRW(t.amount)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
