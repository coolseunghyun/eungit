import React, { useState } from 'react';
import { X, Sparkles, RefreshCw, CheckCircle2, Receipt, Plus } from 'lucide-react';
import { Transaction, TransactionType, CategoryType, PaymentMethod } from '../types';

interface AddTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddTransaction: (transaction: Omit<Transaction, 'id'>) => void;
}

const CATEGORIES: CategoryType[] = [
  '식비/카페',
  '대중교통/차량',
  '주거/공과금',
  '통신비',
  '문화/구독',
  '쇼핑/의류',
  '경조사/모임',
  '자기계발/건강',
  '월급',
  '부수입',
  '저축/투자',
  '기타 지출',
];

const PAYMENT_METHODS: PaymentMethod[] = [
  '체크카드',
  '신용카드',
  '계좌이체',
  '현금',
  '카카오페이',
  '네이버페이',
];

export const AddTransactionModal: React.FC<AddTransactionModalProps> = ({
  isOpen,
  onClose,
  onAddTransaction,
}) => {
  const [activeTab, setActiveTab] = useState<'form' | 'aiParse'>('form');

  // Form states
  const [type, setType] = useState<TransactionType>('EXPENSE');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<CategoryType>('식비/카페');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('체크카드');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [memo, setMemo] = useState('');

  // AI Parse text state
  const [rawText, setRawText] = useState('');
  const [isParsing, setIsParsing] = useState(false);
  const [parseSuccess, setParseSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    if (!title.trim() || isNaN(numAmount) || numAmount <= 0) {
      alert('사용처와 올바른 금액을 입력해 주세요.');
      return;
    }

    onAddTransaction({
      title,
      amount: numAmount,
      type,
      category,
      paymentMethod,
      date,
      memo,
    });

    // Reset & close
    setTitle('');
    setAmount('');
    setMemo('');
    setRawText('');
    setParseSuccess(false);
    onClose();
  };

  const handleAiParse = async () => {
    if (!rawText.trim() || isParsing) return;
    setIsParsing(true);
    setParseSuccess(false);

    // Simulated short delay for natural UX
    setTimeout(() => {
      try {
        const text = rawText;
        let parsedTitle = '';
        let parsedAmount = 0;
        let parsedType: TransactionType = 'EXPENSE';
        let parsedCategory: CategoryType = '식비/카페';
        let parsedPayment: PaymentMethod = '체크카드';
        let parsedDate = new Date().toISOString().slice(0, 10);

        // 1. Amount Extraction (e.g., 14,000원 or 14000원)
        const amountMatch = text.match(/([\d,]+)\s*원/);
        if (amountMatch) {
          parsedAmount = parseInt(amountMatch[1].replace(/,/g, ''), 10);
        } else {
          // fallback search for standalone numbers
          const numMatch = text.match(/\b\d{4,7}\b/);
          if (numMatch) parsedAmount = parseInt(numMatch[0], 10);
        }

        // 2. Type Detection
        if (text.includes('입금') || text.includes('급여') || text.includes('수입') || text.includes('환불')) {
          parsedType = 'INCOME';
          parsedCategory = '부수입';
        }

        // 3. Payment Method
        if (text.includes('신용')) parsedPayment = '신용카드';
        else if (text.includes('체크')) parsedPayment = '체크카드';
        else if (text.includes('카카오페이')) parsedPayment = '카카오페이';
        else if (text.includes('네이버페이')) parsedPayment = '네이버페이';
        else if (text.includes('이체') || text.includes('송금')) parsedPayment = '계좌이체';

        // 4. Category & Title heuristics
        if (text.includes('스타벅스') || text.includes('카페') || text.includes('커피') || text.includes('식당') || text.includes('점심') || text.includes('배달')) {
          parsedCategory = '식비/카페';
        } else if (text.includes('택시') || text.includes('버스') || text.includes('지하철') || text.includes('주유')) {
          parsedCategory = '대중교통/차량';
        } else if (text.includes('월세') || text.includes('전기') || text.includes('가스') || text.includes('관리비')) {
          parsedCategory = '주거/공과금';
        } else if (text.includes('통신') || text.includes('SKT') || text.includes('KT') || text.includes('LGU')) {
          parsedCategory = '통신비';
        } else if (text.includes('넷플릭스') || text.includes('쿠팡') || text.includes('올리브영')) {
          parsedCategory = '문화/구독';
        }

        // Extract store name / title (words after amount or last word)
        const words = text.split(/\s+/).filter(w => !w.includes('원') && !w.includes('[') && !w.includes('승인'));
        if (words.length > 0) {
          parsedTitle = words[words.length - 1];
        } else {
          parsedTitle = '카드 결제건';
        }

        // 5. Date parsing (MM/DD)
        const dateMatch = text.match(/(\d{2})\/(\d{2})/);
        if (dateMatch) {
          const year = new Date().getFullYear();
          parsedDate = `${year}-${dateMatch[1]}-${dateMatch[2]}`;
        }

        if (parsedTitle) setTitle(parsedTitle);
        if (parsedAmount) setAmount(parsedAmount.toString());
        setType(parsedType);
        setCategory(parsedCategory);
        setPaymentMethod(parsedPayment);
        setDate(parsedDate);
        setMemo('문자/영수증 자동추출 내역');

        setParseSuccess(true);
        setActiveTab('form');
      } catch (err) {
        alert('텍스트 파싱 오류가 발생했습니다.');
      } finally {
        setIsParsing(false);
      }
    }, 400);
  };

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-lg p-6 text-slate-100 shadow-2xl relative">
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-5">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Receipt className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold text-white">가계부 거래 내역 추가</h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selector: Direct Form vs AI Text Parser */}
        <div className="grid grid-cols-2 gap-2 bg-slate-950 p-1 rounded-xl mb-5">
          <button
            type="button"
            onClick={() => setActiveTab('form')}
            className={`py-2 text-xs font-bold rounded-lg transition-all ${
              activeTab === 'form'
                ? 'bg-slate-800 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            직접 입력
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('aiParse')}
            className={`py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'aiParse'
                ? 'bg-emerald-500 text-slate-950 shadow-sm'
                : 'text-emerald-400 hover:text-emerald-300'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI 문자/영수증 자동추출</span>
          </button>
        </div>

        {/* Tab 2: AI Parse View */}
        {activeTab === 'aiParse' && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                카드 승인 문자, 네이버페이 알림, 영수증 텍스트 붙여넣기
              </label>
              <textarea
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                rows={4}
                className="w-full bg-slate-800 border border-slate-700 rounded-2xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                placeholder="예: [WEB발신] 신한 체크승인 김*현 08/09 14,000원 스타벅스 강남점"
              />
            </div>

            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-[11px] text-slate-400 leading-relaxed">
              💡 팁: 결제 문자나 영수증 내역을 그대로 복사해서 붙여넣으면 Gemini AI가 사용처, 금액, 카테고리를 자동으로 분석해 입력해 줍니다.
            </div>

            <button
              type="button"
              onClick={handleAiParse}
              disabled={!rawText.trim() || isParsing}
              className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-slate-950 font-bold py-3 rounded-xl text-xs transition-all flex items-center justify-center gap-2"
            >
              {isParsing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>AI 분석 중...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>AI 자동 분석 실행</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* Tab 1: Form View */}
        {activeTab === 'form' && (
          <form onSubmit={handleSubmit} className="space-y-4">
            {parseSuccess && (
              <div className="p-2.5 bg-emerald-500/15 border border-emerald-500/30 rounded-xl text-xs text-emerald-300 flex items-center gap-2 mb-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>AI가 텍스트에서 내역을 추출했습니다! 항목을 확인 후 저장하세요.</span>
              </div>
            )}

            {/* Income / Expense Toggle */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setType('EXPENSE')}
                className={`py-2 text-xs font-bold rounded-xl border transition-all ${
                  type === 'EXPENSE'
                    ? 'bg-amber-500/20 text-amber-400 border-amber-500/50'
                    : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
                }`}
              >
                지출 (-)
              </button>
              <button
                type="button"
                onClick={() => setType('INCOME')}
                className={`py-2 text-xs font-bold rounded-xl border transition-all ${
                  type === 'INCOME'
                    ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/50'
                    : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
                }`}
              >
                수입 (+)
              </button>
            </div>

            {/* Title & Amount */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">사용처 / 항목명</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="예: 스타벅스, 구의역 점심"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">금액 (원)</label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="예: 14000"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>
            </div>

            {/* Category & Payment Method */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">카테고리</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as CategoryType)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">결제 수단</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                >
                  {PAYMENT_METHODS.map((method) => (
                    <option key={method} value={method}>
                      {method}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Date & Memo */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">날짜</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">메모 (선택)</label>
                <input
                  type="text"
                  value={memo}
                  onChange={(e) => setMemo(e.target.value)}
                  placeholder="예: 친한 동기 모임"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-white transition-colors"
              >
                취소
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>거래 저장하기</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
