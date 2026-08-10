import React, { useState, useEffect } from 'react';
import { Sparkles, Copy, Check, Send, Bot, User, RefreshCw, Lightbulb, MessageSquare, ShieldCheck, Zap } from 'lucide-react';
import { PromptTemplate, CoachMessage, UserFinancialProfile, Transaction } from '../types';
import { INITIAL_PROMPT_TEMPLATES } from '../data/initialData';
import { getStoredPrompts, saveStoredPrompts } from '../utils/storage';

interface PromptStudioProps {
  userProfile: UserFinancialProfile;
  transactions: Transaction[];
}

export const PromptStudio: React.FC<PromptStudioProps> = ({ userProfile, transactions }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('전부');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [prompts, setPrompts] = useState<PromptTemplate[]>(() => getStoredPrompts());

  // Load local prompts
  useEffect(() => {
    const stored = getStoredPrompts();
    if (stored && stored.length > 0) {
      setPrompts(stored);
    }
  }, []);

  // Custom Prompt Generator Input States
  const [genGoal, setGenGoal] = useState('비상금 500만원 마련 & 통장 쪼개기');
  const [genConcern, setGenConcern] = useState('월세와 배달음식 식비가 너무 많이 나감');
  const [isGenerating, setIsGenerating] = useState(false);
  const [overallTip, setOverallTip] = useState<string | null>(null);

  // Chat state
  const [messages, setMessages] = useState<CoachMessage[]>([
    {
      id: 'msg-1',
      sender: 'ai',
      text: `안녕하세요! 사회 초년생 전담 **AI 금융 코치**입니다. 👋\n\n현재 설정하신 월급 **${(userProfile.monthlySalary / 10000).toLocaleString()}만원**과 저축 목표 **${userProfile.targetSavingsRate}%** 데이터를 바탕으로 맞춤형 자문을 드립니다.\n\n아래 엄선된 **프롬프트 카드**를 클릭하시거나 자유롭게 궁금한 점을 질문해보세요!`,
      timestamp: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isCoachLoading, setIsCoachLoading] = useState(false);

  const categories = ['전부', '통장쪼개기', '지출절약', '절세/연말정산', '청년정책', '비상금/저축'];

  const filteredPrompts = selectedCategory === '전부'
    ? prompts
    : prompts.filter((p) => p.category === selectedCategory);

  const handleCopyPrompt = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSendPromptToChat = (promptText: string) => {
    sendMessage(promptText);
  };

  // Local Intelligent Financial Coaching Engine
  const generateLocalAnswer = (query: string): string => {
    const salaryTenThousand = Math.round(userProfile.monthlySalary / 10000);
    const targetSavingsAmount = Math.round((userProfile.monthlySalary * userProfile.targetSavingsRate) / 100);
    const targetSavingsTenThousand = Math.round(targetSavingsAmount / 10000);
    const fixedExpense = Math.round((userProfile.monthlySalary * 0.3) / 10000);
    const livingExpense = Math.round((userProfile.monthlySalary * 0.2) / 10000);

    const q = query.toLowerCase();

    if (q.includes('통장') || q.includes('쪼개기') || q.includes('비율')) {
      return `💡 **월급 ${salaryTenThousand}만원 기준 사회 초년생 통장 쪼개기 시스템 솔루션**

1. **[월급 통장 (A)]**: 입출금 전용
   - 월급 입금 직후 고정비 자동이체 후 잔액을 0원으로 만듭니다.
2. **[고정비 통장 (B)]**: 약 ${fixedExpense}만원 설정
   - 월세, 공과금, 통신비, 대출이자를 전용 자동이체 계좌로 격리합니다.
3. **[저축/투자 통장 (C)]**: 약 ${targetSavingsTenThousand}만원 (${userProfile.targetSavingsRate}%)
   - 월급날 당일 자동이체하여 강제 저축을 실행합니다. (청년도약계좌, 적금, ETF)
4. **[생활비 통장 (D)]**: 약 ${livingExpense}만원 (체크카드 연동)
   - 식비, 쇼핑, 문화생활 예산을 한도 내에서만 지출하도록 통제합니다.
5. **[비상금 통장 (E)]**: CMA/파킹통장 (최소 300~500만원 목표)
   - 급작스러운 병원비나 경조사에 대비합니다.`;
    }

    if (q.includes('연말정산') || q.includes('절세') || q.includes('신용카드') || q.includes('체크카드')) {
      return `📊 **사회 초년생 연말정산 최적화 공제 가이드**

- **총급여의 25%까지**: 혜택(포인트, 할인)이 좋은 **신용카드**를 먼저 사용하여 25% 금액을 채웁니다.
- **25% 초과 지출분**: 소득공제율이 2배 높은 **체크카드(30%)** 및 **현금영수증(30%)**을 적극 활용하세요. (신용카드는 15%)
- **청년 주택청약 종합저축**: 연 300만원 한도 내 납입액의 40% (최대 120만원) 소득공제 가능합니다.
- **연금저축 / IRP 계좌**: 연 900만원 한도 세액공제(16.5% 환급)를 활용하면 연 최대 148만 5천원의 세금을 환급받을 수 있습니다.`;
    }

    if (q.includes('비상금') || q.includes('cma') || q.includes('파킹')) {
      return `🛡️ **사회 초년생 비상금 마련 & 파킹통장 운용 전략**

- **목표 금액**: 월 필수 고정비 + 최소 생활비의 3~6개월치 (약 300만~500만원).
- **추천 파킹통장**: 토스뱅크 파킹통장, 카카오뱅크 세이프박스, OK저축은행, 네이버페이 머니 하나 통장 (연 2.5% ~ 3.5% 일수익 지급).
- **운용 원칙**: 지출 통제에 차질이 없도록 생활비 통장과 반드시 분리하고, 경조사 및 긴급상황 외에는 절대로 인출하지 마세요!`;
    }

    if (q.includes('식비') || q.includes('배달') || q.includes('절약') || q.includes('지출')) {
      return `🍱 **배달음식 및 불필요 지출 감축 실천 3단계**

1. **주간 식비 예산제**: 월 식비 예산을 4주로 나누어 한 주 단위로 생활비 체크카드에 충전해서 쓰세요.
2. **배달 앱 지우기 & 포장 활용**: 배달팁만 한 달에 5~10만원 이상 절감됩니다.
3. **구독 다이어트**: 사용 빈도가 낮은 OTT 및 스트리밍 서비스를 정리하여 월 3~5만원의 숨은 고정비를 확보하세요.`;
    }

    return `🎯 **사회 초년생 맞춤 자산관리 AI 코칭 보고서**

월급 **${salaryTenThousand}만원**을 기준으로 추천드리는 자산 배분 가이드입니다:

1. **목표 저축액 (${userProfile.targetSavingsRate}%)**: 매월 약 **${targetSavingsTenThousand}만원**을 월급날 자동이체로 우선 저축하세요.
2. **청년 전용 정책금융 활용**: 청년도약계좌(정부기여금+비과세) 및 청년 우대형 청약통장을 반드시 활용하세요.
3. **지출 파악**: 가계부 탭에서 수입과 지출 내역을 기록하면 월별 소비 성향을 한눈에 파악하고 피드백받을 수 있습니다.

추가로 궁금한 항목(예: 통장 쪼개기, 연말정산 카드 조합, 비상금 파킹통장)을 질문해 주세요!`;
  };

  const sendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isCoachLoading) return;

    const userMsg: CoachMessage = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (textToSend === inputText) setInputText('');
    setIsCoachLoading(true);

    // Natural short delay for coaching answer
    setTimeout(() => {
      const answer = generateLocalAnswer(textToSend);
      const aiMsg: CoachMessage = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: answer,
        timestamp: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, aiMsg]);
      setIsCoachLoading(false);
    }, 500);
  };

  // Generate customized prompts using Local Engine
  const handleGenerateCustomPrompts = (e: React.FormEvent) => {
    e.preventDefault();
    setIsGenerating(true);

    setTimeout(() => {
      const salaryTenThousand = Math.round(userProfile.monthlySalary / 10000);
      const generated: PromptTemplate[] = [
        {
          id: `gen-${Date.now()}-1`,
          title: `월급 ${salaryTenThousand}만원 기준 [${genGoal}] 맞춤 로드맵`,
          category: '통장쪼개기',
          description: `${genGoal} 달성을 위해 수입의 몇 %를 저축해야 하는지 분석합니다.`,
          promptText: `내 월급은 ${salaryTenThousand}만원이고 목표는 '${genGoal}'이야. 저축률을 몇 %로 가져가야 조기 달성 가능한지 통장 쪼개기 비율을 짜줘.`,
          badge: '맞춤 AI',
        },
        {
          id: `gen-${Date.now()}-2`,
          title: `고민 해결: [${genConcern}] 방지 생활비 통제법`,
          category: '지출절약',
          description: `현재 가장 큰 고민인 '${genConcern}' 항목의 지출을 줄이는 팁입니다.`,
          promptText: `현재 가장 큰 고민이 '${genConcern}'이야. 사회 초년생 입장에서 이 지출을 효과적으로 줄일 수 있는 체크카드 활용법과 예산 관리 팁을 알려줘.`,
          badge: '고민해결',
        },
        {
          id: `gen-${Date.now()}-3`,
          title: '청년 전용 세액공제 & 정부지원금 조회',
          category: '청년정책',
          description: '월급 300만원 이하 사회 초년생이 놓치기 쉬운 비과세 혜택입니다.',
          promptText: `월급 ${salaryTenThousand}만원 사회 초년생이 필수 가입해야 할 청년도약계좌, 청년 주택청약, 세액공제 혜택을 알려줘.`,
          badge: '청년정책',
        },
        {
          id: `gen-${Date.now()}-4`,
          title: '비상금 파킹통장 시뮬레이션',
          category: '비상금/저축',
          description: '급작스러운 지출에 대비하기 위한 CMA/파킹통장 운용 전략입니다.',
          promptText: `월급 ${salaryTenThousand}만원일 때 적정한 비상금 파킹통장 목표 금액과 추천 운용 방식을 말해줘.`,
          badge: '비상금전략',
        },
      ];

      const updatedPrompts = [...generated, ...prompts];
      setPrompts(updatedPrompts);
      saveStoredPrompts(updatedPrompts);
      setOverallTip(`[${genGoal}] 목표를 위해 월급의 최소 ${userProfile.targetSavingsRate}% 이상을 먼저 저축 통장으로 자동이체 하세요!`);
      setIsGenerating(false);
    }, 600);
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Hero Banner for Prompts */}
      <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 border border-emerald-500/20 rounded-3xl p-6 sm:p-8 relative overflow-hidden shadow-xl">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-semibold mb-3">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400 animate-spin" style={{ animationDuration: '4s' }} />
            사회 초년생 맞춤형 AI 프롬프트
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mb-2">
            어떻게 자산을 관리해야 할지 모르겠나요?
          </h2>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            질문 하나만 잘해도 월급 관리의 절반이 해결됩니다. 아래 검증된 프롬프트 카드를 클릭하면 AI 코치가 즉시 최적의 통장 쪼개기와 자산 가이드를 제공합니다.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Prompt Library & Generator (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Custom Prompt Generator Box */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-amber-400" />
                내 상황 맞춤 AI 프롬프트 생성기
              </h3>
              <span className="text-xs text-slate-400">Gemini 3.6 Flash</span>
            </div>

            <form onSubmit={handleGenerateCustomPrompts} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-slate-300 mb-1">
                    목표 (예: 비상금 마련, 주택청약)
                  </label>
                  <input
                    type="text"
                    value={genGoal}
                    onChange={(e) => setGenGoal(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                    placeholder="예: 청년도약계좌 가입하기"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-300 mb-1">
                    현재 가장 큰 고민
                  </label>
                  <input
                    type="text"
                    value={genConcern}
                    onChange={(e) => setGenConcern(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                    placeholder="예: 배달음식 비용 과다"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isGenerating}
                className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-bold py-2.5 px-4 rounded-xl text-xs transition-all flex items-center justify-center gap-2"
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>맞춤 프롬프트 생성 중...</span>
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4" />
                    <span>내 월급 기준 맞춤 프롬프트 4종 새로 만들기</span>
                  </>
                )}
              </button>
            </form>

            {overallTip && (
              <div className="mt-3 p-3 bg-emerald-950/40 border border-emerald-500/30 rounded-xl text-xs text-emerald-200 flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="font-bold text-emerald-300">AI 한 줄 팁: </strong>
                  {overallTip}
                </div>
              </div>
            )}
          </div>

          {/* Preset Prompts Header & Filters */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-emerald-400" />
                추천 AI 금융 질문 프롬프트 라이브러리
              </h3>
              <span className="text-xs text-slate-400">총 {filteredPrompts.length}개</span>
            </div>

            {/* Category Pills */}
            <div className="flex gap-1.5 overflow-x-auto pb-2 scrollbar-none mb-4">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-xl whitespace-nowrap transition-all ${
                    selectedCategory === cat
                      ? 'bg-emerald-500 text-slate-950 font-bold shadow-sm'
                      : 'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Prompt Cards Grid */}
            <div className="space-y-3">
              {filteredPrompts.map((p) => (
                <div
                  key={p.id}
                  className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-4 transition-all hover:shadow-md group"
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-md">
                        {p.badge}
                      </span>
                      <h4 className="text-sm font-bold text-white group-hover:text-emerald-300 transition-colors">
                        {p.title}
                      </h4>
                    </div>
                  </div>

                  <p className="text-xs text-slate-400 mb-3 leading-relaxed">
                    {p.description}
                  </p>

                  <div className="bg-slate-950/80 border border-slate-800/80 rounded-xl p-3 text-xs text-slate-300 font-mono mb-3 leading-normal">
                    "{p.promptText}"
                  </div>

                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => handleCopyPrompt(p.id, p.promptText)}
                      className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5"
                    >
                      {copiedId === p.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="text-emerald-400">복사됨!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>텍스트 복사</span>
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => handleSendPromptToChat(p.promptText)}
                      className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>AI 질문 실행</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Interactive AI Coach Chat (5 Cols) */}
        <div className="lg:col-span-5 flex flex-col h-[650px] bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-lg sticky top-20">
          {/* Chat Header */}
          <div className="bg-slate-850 px-4 py-3 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-white">사회 초년생 전담 AI 금융 코치</h3>
                <p className="text-[10px] text-emerald-400 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  실시간 맞춤 자문 가능
                </p>
              </div>
            </div>
            <button
              onClick={() =>
                setMessages([
                  {
                    id: 'msg-1',
                    sender: 'ai',
                    text: '대화가 초기화되었습니다. 궁금한 금융 질문을 남겨주세요!',
                    timestamp: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }),
                  },
                ])
              }
              className="text-slate-400 hover:text-white p-1 rounded-md text-xs flex items-center gap-1"
              title="대화 내역 비우기"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-950/50">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-2.5 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.sender === 'ai' && (
                  <div className="w-7 h-7 rounded-lg bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0 mt-0.5">
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                )}

                <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-emerald-500 text-slate-950 font-medium rounded-tr-none'
                    : 'bg-slate-800 text-slate-100 border border-slate-700/80 rounded-tl-none whitespace-pre-line'
                }`}>
                  {msg.text}
                  <div className={`text-[9px] mt-1 text-right ${
                    msg.sender === 'user' ? 'text-slate-800' : 'text-slate-400'
                  }`}>
                    {msg.timestamp}
                  </div>
                </div>

                {msg.sender === 'user' && (
                  <div className="w-7 h-7 rounded-lg bg-slate-700 flex items-center justify-center text-white shrink-0 mt-0.5">
                    <User className="w-3.5 h-3.5" />
                  </div>
                )}
              </div>
            ))}

            {isCoachLoading && (
              <div className="flex gap-2.5 justify-start">
                <div className="w-7 h-7 rounded-lg bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
                  <Bot className="w-3.5 h-3.5 animate-bounce" />
                </div>
                <div className="bg-slate-800 border border-slate-700/80 rounded-2xl rounded-tl-none px-4 py-3 text-xs text-slate-400 flex items-center gap-2">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-emerald-400" />
                  AI 코치가 답변을 작성 중입니다...
                </div>
              </div>
            )}
          </div>

          {/* Chat Input */}
          <div className="p-3 bg-slate-900 border-t border-slate-800">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(inputText);
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="예: 월급 260만원에 적절한 통장 쪼개기 비율은?"
                className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                disabled={isCoachLoading}
              />
              <button
                type="submit"
                disabled={!inputText.trim() || isCoachLoading}
                className="bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-slate-950 p-2.5 rounded-xl font-bold transition-all"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
