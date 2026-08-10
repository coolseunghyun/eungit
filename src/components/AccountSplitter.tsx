import React, { useState } from 'react';
import { Wallet, ArrowRight, ShieldAlert, Sparkles, CheckCircle2, HelpCircle, RefreshCw, Calculator, ArrowUpRight } from 'lucide-react';
import { AccountSplit, UserFinancialProfile } from '../types';
import { INITIAL_ACCOUNT_SPLITS } from '../data/initialData';

interface AccountSplitterProps {
  userProfile: UserFinancialProfile;
  onSendToCoach: (promptText: string) => void;
}

export const AccountSplitter: React.FC<AccountSplitterProps> = ({
  userProfile,
  onSendToCoach,
}) => {
  const [fixedPct, setFixedPct] = useState(20);
  const [variablePct, setVariablePct] = useState(35);
  const [savingsPct, setSavingsPct] = useState(45);

  const salary = userProfile.monthlySalary;

  // Real-time amounts in KRW
  const fixedAmount = Math.round((salary * fixedPct) / 100);
  const variableAmount = Math.round((salary * variablePct) / 100);
  const savingsAmount = Math.round((salary * savingsPct) / 100);

  const totalPct = fixedPct + variablePct + savingsPct;

  const formatKRW = (num: number) => {
    return new Intl.NumberFormat('ko-KR').format(num) + '원';
  };

  const handleAskCoachAboutRatio = () => {
    const prompt = `사회 초년생 월급 ${(salary / 10000).toLocaleString()}만원 기준으로 통장 쪼개기 비율을 설정했어:
- 고정지출: ${fixedPct}% (${formatKRW(fixedAmount)})
- 변동지출(생활비): ${variablePct}% (${formatKRW(variableAmount)})
- 저축 및 비상금: ${savingsPct}% (${formatKRW(savingsAmount)})

이 비율이 현실적인지 평가해주고, 카카오뱅크나 토스로 자동이체를 세팅할 때 주의할 점과 추천 은행 상품을 안내해줘.`;

    onSendToCoach(prompt);
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-indigo-500/20 rounded-3xl p-6 sm:p-8">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-semibold mb-3">
            <Wallet className="w-3.5 h-3.5 text-indigo-400" />
            사회 초년생 핵심 재테크
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mb-2">
            월급이 통장을 스쳐 지나가지 않게 만드는 '통장 쪼개기 4종 세트'
          </h2>
          <p className="text-slate-300 text-sm leading-relaxed">
            돈을 모으는 가장 쉬운 방법은 의지력을 쓰지 않는 시스템입니다. 월급날 즉시 고정지출과 저축 통장으로 자동이체되도록 세팅해두세요.
          </p>
        </div>
      </div>

      {/* Calculator Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-800 mb-6">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Calculator className="w-5 h-5 text-emerald-400" />
              나만의 통장 쪼개기 실시간 슬라이더
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              실수령액 월 {(salary / 10000).toLocaleString()}만원 기준으로 비율을 조절해 보세요.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-slate-950 px-4 py-2 rounded-2xl border border-slate-800">
            <span className="text-xs text-slate-400">합계 비율:</span>
            <span className={`text-base font-extrabold ${totalPct === 100 ? 'text-emerald-400' : 'text-amber-400'}`}>
              {totalPct}%
            </span>
            {totalPct !== 100 && (
              <span className="text-[10px] text-amber-400">(합계 100%에 맞추세요)</span>
            )}
          </div>
        </div>

        {/* Sliders Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Slider 1: Fixed */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">고정 지출 통장</span>
              <span className="text-sm font-extrabold text-white">{fixedPct}%</span>
            </div>

            <input
              type="range"
              min="5"
              max="60"
              value={fixedPct}
              onChange={(e) => setFixedPct(parseInt(e.target.value))}
              className="w-full accent-indigo-500 cursor-pointer"
            />

            <div>
              <div className="text-[11px] text-slate-400">월 할당 금액</div>
              <div className="text-lg font-bold text-white">{formatKRW(fixedAmount)}</div>
            </div>

            <p className="text-[11px] text-slate-400 leading-normal">
              월세, 통신비, 공과금, 구독료 등 숨만 쉬어도 나가는 돈
            </p>
          </div>

          {/* Slider 2: Variable */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">변동 지출 (생활비)</span>
              <span className="text-sm font-extrabold text-white">{variablePct}%</span>
            </div>

            <input
              type="range"
              min="10"
              max="70"
              value={variablePct}
              onChange={(e) => setVariablePct(parseInt(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer"
            />

            <div>
              <div className="text-[11px] text-slate-400">월 할당 금액</div>
              <div className="text-lg font-bold text-white">{formatKRW(variableAmount)}</div>
            </div>

            <p className="text-[11px] text-slate-400 leading-normal">
              식비, 카페, 대중교통, 쇼핑, 모임비 등 체크카드 사용
            </p>
          </div>

          {/* Slider 3: Savings */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">비상금 & 저축/투자</span>
              <span className="text-sm font-extrabold text-white">{savingsPct}%</span>
            </div>

            <input
              type="range"
              min="10"
              max="80"
              value={savingsPct}
              onChange={(e) => setSavingsPct(parseInt(e.target.value))}
              className="w-full accent-emerald-500 cursor-pointer"
            />

            <div>
              <div className="text-[11px] text-slate-400">월 할당 금액</div>
              <div className="text-lg font-bold text-emerald-400">{formatKRW(savingsAmount)}</div>
            </div>

            <p className="text-[11px] text-slate-400 leading-normal">
              월급날 즉시 자동이체! 적금, CMA 비상금 파킹통장
            </p>
          </div>
        </div>

        {/* Action Button */}
        <div className="flex justify-end">
          <button
            onClick={handleAskCoachAboutRatio}
            className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-6 py-3 rounded-2xl text-xs sm:text-sm shadow-lg shadow-emerald-500/20 flex items-center gap-2 transition-all active:scale-95"
          >
            <Sparkles className="w-4 h-4" />
            <span>이 비율로 AI 코치에게 평가 & 은행 추천 요청하기</span>
          </button>
        </div>
      </div>

      {/* 4 Account Cards Explanation Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {INITIAL_ACCOUNT_SPLITS.map((acc) => (
          <div key={acc.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <span className={`w-3 h-3 rounded-full ${acc.bankColor}`} />
                {acc.name}
              </h4>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                권장 {acc.type === 'PAYCHECK' ? '100% 수령' : acc.targetPercentage + '%'}
              </span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              {acc.description}
            </p>

            <div className="bg-slate-950 p-2.5 rounded-xl text-[11px] text-slate-400 border border-slate-850">
              <strong className="text-slate-200">추천 통장 종류: </strong>
              {acc.recommendedAccountType}
            </div>
          </div>
        ))}
      </div>

      {/* Auto Transfer Schedule Setup Guide */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
        <h3 className="text-base font-bold text-white mb-3 flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-teal-400" />
          자동이체 날짜배치 황금 스케줄 (예: 월급날 25일 기준)
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
            <div className="font-bold text-emerald-400 mb-1">📅 25일 (월급날)</div>
            <p className="text-slate-300">월급 입금 수령 (월급 통장)</p>
          </div>
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
            <div className="font-bold text-indigo-400 mb-1">📅 26일 (자동이체 1차)</div>
            <p className="text-slate-300">저축/적금/CMA 파킹통장 자동이체 즉시 실행</p>
          </div>
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
            <div className="font-bold text-amber-400 mb-1">📅 26일 (자동이체 2차)</div>
            <p className="text-slate-300">고정지출 및 변동지출 생활비 통장 이체</p>
          </div>
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
            <div className="font-bold text-teal-400 mb-1">📅 27일 이후</div>
            <p className="text-slate-300">변동지출 통장 잔액 한도 내에서 통제하며 소비</p>
          </div>
        </div>
      </div>
    </div>
  );
};
