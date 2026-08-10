import React, { useState } from 'react';
import { CheckSquare, CheckCircle2, Circle, Sparkles, HelpCircle, ShieldCheck, BookOpen } from 'lucide-react';
import { ChecklistItem } from '../types';
import { INITIAL_CHECKLIST } from '../data/initialData';

interface ChecklistProps {
  onSendToCoach: (promptText: string) => void;
}

export const Checklist: React.FC<ChecklistProps> = ({ onSendToCoach }) => {
  const [items, setItems] = useState<ChecklistItem[]>(INITIAL_CHECKLIST);

  const toggleItem = (id: string) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, completed: !item.completed } : item))
    );
  };

  const completedCount = items.filter((i) => i.completed).length;
  const progressPct = Math.round((completedCount / items.length) * 100);

  return (
    <div className="space-y-8 pb-12">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-teal-950 to-slate-900 border border-teal-500/20 rounded-3xl p-6 sm:p-8">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/30 text-teal-300 text-xs font-semibold mb-3">
            <CheckSquare className="w-3.5 h-3.5 text-teal-400" />
            사회 초년생 첫 단추
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mb-2">
            직장 1~3년차 필수 금융 로드맵 체크리스트
          </h2>
          <p className="text-slate-300 text-sm leading-relaxed">
            월급 관리, 절세, 청년 우대 정책, 필수 보험까지 하나씩 체크해 나가며 자산 형성의 단단한 기틀을 다지세요.
          </p>
        </div>
      </div>

      {/* Progress Bar Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-base font-bold text-white">체크리스트 진척도</h3>
            <p className="text-xs text-slate-400">총 {items.length}개 항목 중 {completedCount}개 완료</p>
          </div>
          <span className="text-2xl font-black text-emerald-400">{progressPct}%</span>
        </div>

        <div className="w-full bg-slate-800 h-3 rounded-full overflow-hidden">
          <div
            className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Checklist Items Grid */}
      <div className="space-y-3">
        {items.map((item) => (
          <div
            key={item.id}
            className={`bg-slate-900 border rounded-2xl p-4 sm:p-5 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
              item.completed
                ? 'border-emerald-500/30 bg-slate-900/60'
                : 'border-slate-800 hover:border-slate-700'
            }`}
          >
            <div className="flex items-start space-x-3.5">
              <button
                onClick={() => toggleItem(item.id)}
                className="mt-0.5 text-slate-400 hover:text-emerald-400 transition-colors shrink-0"
              >
                {item.completed ? (
                  <CheckCircle2 className="w-6 h-6 text-emerald-400 fill-emerald-500/10" />
                ) : (
                  <Circle className="w-6 h-6 text-slate-600 hover:text-slate-400" />
                )}
              </button>

              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2 py-0.5 text-[10px] font-bold bg-slate-800 text-slate-300 border border-slate-700 rounded-md">
                    {item.category}
                  </span>
                  <h4 className={`text-sm font-bold ${item.completed ? 'text-slate-400 line-through' : 'text-white'}`}>
                    {item.title}
                  </h4>
                </div>

                <p className="text-xs text-slate-400 leading-relaxed">
                  {item.description}
                </p>
              </div>
            </div>

            {item.tipPrompt && (
              <button
                onClick={() => onSendToCoach(item.tipPrompt!)}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl whitespace-nowrap transition-colors flex items-center gap-1.5 shrink-0 self-end sm:self-center"
              >
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                <span>AI 자문 요청</span>
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
