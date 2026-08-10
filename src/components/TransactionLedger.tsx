import React, { useState } from 'react';
import { 
  Search, Filter, Trash2, ArrowUpRight, ArrowDownRight, Plus, Sparkles, Receipt, Calendar, CreditCard, Tag
} from 'lucide-react';
import { Transaction, CategoryType, TransactionType } from '../types';

interface TransactionLedgerProps {
  transactions: Transaction[];
  onDeleteTransaction: (id: string) => void;
  onOpenAddModal: () => void;
}

const CATEGORY_LIST: string[] = [
  '전체',
  '식비/카페',
  '대중교통/차량',
  '주거/공과금',
  '통신비',
  '문화/구독',
  '쇼핑/의류',
  '경조사/모임',
  '자기계발/건강',
  '월급',
  '저축/투자',
];

export const TransactionLedger: React.FC<TransactionLedgerProps> = ({
  transactions,
  onDeleteTransaction,
  onOpenAddModal,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('전체');
  const [selectedType, setSelectedType] = useState<'ALL' | TransactionType>('ALL');

  // Filtered transactions
  const filteredTransactions = transactions.filter((t) => {
    const matchesSearch = t.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (t.memo && t.memo.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesCategory = selectedCategory === '전체' || t.category === selectedCategory;
    const matchesType = selectedType === 'ALL' || t.type === selectedType;

    return matchesSearch && matchesCategory && matchesType;
  });

  // Calculate totals for filtered view
  const filteredIncome = filteredTransactions
    .filter((t) => t.type === 'INCOME')
    .reduce((sum, t) => sum + t.amount, 0);

  const filteredExpense = filteredTransactions
    .filter((t) => t.type === 'EXPENSE')
    .reduce((sum, t) => sum + t.amount, 0);

  const formatKRW = (num: number) => {
    return new Intl.NumberFormat('ko-KR').format(num) + '원';
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Ledger Header & Actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Receipt className="w-5 h-5 text-emerald-400" />
            수입 & 지출 가계부 내역
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            등록된 거래 목록을 검색하고 카테고리별로 모아보세요.
          </p>
        </div>

        <button
          onClick={onOpenAddModal}
          className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-4 py-2.5 rounded-xl text-xs shadow-md shadow-emerald-500/20 flex items-center gap-1.5 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>새 거래 작성 (AI 자동추출 가능)</span>
        </button>
      </div>

      {/* Summary Box for Filtered Items */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-900 border border-slate-800 rounded-2xl p-4">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <ArrowUpRight className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-medium text-slate-400">조회 수입</div>
            <div className="text-sm font-bold text-emerald-400">+{formatKRW(filteredIncome)}</div>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
            <ArrowDownRight className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-medium text-slate-400">조회 지출</div>
            <div className="text-sm font-bold text-amber-400">-{formatKRW(filteredExpense)}</div>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-slate-800 flex items-center justify-center text-slate-300">
            <Tag className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-medium text-slate-400">총 조회 건수</div>
            <div className="text-sm font-bold text-white">{filteredTransactions.length}건</div>
          </div>
        </div>
      </div>

      {/* Filter Controls Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="사용처, 내역, 메모 검색..."
              className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          {/* Type Filter Tabs */}
          <div className="flex items-center bg-slate-950 p-1 rounded-xl w-full sm:w-auto">
            <button
              onClick={() => setSelectedType('ALL')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
                selectedType === 'ALL' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              전체
            </button>
            <button
              onClick={() => setSelectedType('EXPENSE')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
                selectedType === 'EXPENSE' ? 'bg-amber-500/20 text-amber-400' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              지출
            </button>
            <button
              onClick={() => setSelectedType('INCOME')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
                selectedType === 'INCOME' ? 'bg-emerald-500/20 text-emerald-400' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              수입
            </button>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {CATEGORY_LIST.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-2.5 py-1 text-[11px] font-medium rounded-lg whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : 'bg-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Transactions List */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        {filteredTransactions.length > 0 ? (
          <div className="divide-y divide-slate-800">
            {filteredTransactions.map((t) => (
              <div
                key={t.id}
                className="p-4 hover:bg-slate-850 transition-colors flex items-center justify-between gap-4 group"
              >
                <div className="flex items-center space-x-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      t.type === 'INCOME'
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : 'bg-slate-800 text-slate-300 border border-slate-700'
                    }`}
                  >
                    {t.type === 'INCOME' ? (
                      <ArrowUpRight className="w-5 h-5" />
                    ) : (
                      <CreditCard className="w-5 h-5 text-slate-400" />
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-bold text-white truncate">{t.title}</h4>
                      <span className="px-2 py-0.5 text-[10px] font-semibold bg-slate-800 text-slate-300 border border-slate-700 rounded-md shrink-0">
                        {t.category}
                      </span>
                    </div>

                    <div className="text-[11px] text-slate-400 flex items-center gap-2 mt-1">
                      <span>{t.date}</span>
                      <span>•</span>
                      <span>{t.paymentMethod}</span>
                      {t.memo && (
                        <>
                          <span>•</span>
                          <span className="text-slate-300 italic truncate">{t.memo}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-3 shrink-0">
                  <div className={`text-sm font-extrabold text-right ${
                    t.type === 'INCOME' ? 'text-emerald-400' : 'text-slate-100'
                  }`}>
                    {t.type === 'INCOME' ? '+' : '-'}{formatKRW(t.amount)}
                  </div>

                  <button
                    onClick={() => onDeleteTransaction(t.id)}
                    className="opacity-0 group-hover:opacity-100 p-1.5 text-slate-500 hover:text-red-400 transition-all rounded-lg hover:bg-slate-800"
                    title="삭제"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center">
            <Receipt className="w-8 h-8 text-slate-600 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-300">검색 조건에 맞는 거래 내역이 없습니다.</p>
            <p className="text-xs text-slate-500 mt-1">다른 검색어나 카테고리를 선택해 보세요.</p>
          </div>
        )}
      </div>
    </div>
  );
};
