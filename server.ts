import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Helper to get Gemini Client lazily
const getGemini = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY가 설정되지 않았습니다.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

// In-Memory Database Stores
let dbTransactions = [
  {
    id: "tx-1",
    title: "8월 월급 (기본급+수당)",
    amount: 2600000,
    type: "INCOME",
    category: "월급",
    paymentMethod: "계좌이체",
    date: "2026-08-25",
    memo: "회사 급여 입금",
  },
  {
    id: "tx-2",
    title: "청년도약계좌 적금 자동이체",
    amount: 700000,
    type: "EXPENSE",
    category: "저축/투자",
    paymentMethod: "계좌이체",
    date: "2026-08-26",
    memo: "정부 매칭금 포함 적금",
  },
  {
    id: "tx-3",
    title: "CMA 비상금 파킹통장 이체",
    amount: 300000,
    type: "EXPENSE",
    category: "저축/투자",
    paymentMethod: "계좌이체",
    date: "2026-08-26",
    memo: "비상금 목표 달성용",
  },
  {
    id: "tx-4",
    title: "원룸 월세",
    amount: 450000,
    type: "EXPENSE",
    category: "주거/공과금",
    paymentMethod: "계좌이체",
    date: "2026-08-01",
    memo: "고정 지출",
  },
  {
    id: "tx-5",
    title: "알뜰폰 통신비",
    amount: 28900,
    type: "EXPENSE",
    category: "통신비",
    paymentMethod: "체크카드",
    date: "2026-08-05",
    memo: "무제한 요금제",
  },
  {
    id: "tx-6",
    title: "구의역 직장인 점심 식대",
    amount: 11000,
    type: "EXPENSE",
    category: "식비/카페",
    paymentMethod: "체크카드",
    date: "2026-08-08",
    memo: "김치찌개 정식",
  },
];

let dbProfile = {
  monthlySalary: 2600000,
  paycheckDay: 25,
  targetSavingsRate: 45,
  fixedExpenseGoal: 550000,
  variableExpenseGoal: 880000,
};

let dbPrompts = [
  {
    id: "prompt-1",
    title: "월급 250만원 기준 통장 쪼개기 황금 비율",
    category: "통장쪼개기",
    description: "사회 초년생의 기본! 월급을 4개 통장으로 분원하고 자동이체 날짜를 맞추는 세부적인 팁을 요청합니다.",
    promptText: "사회 초년생이고 실수령 월급은 260만원입니다. 고정지출 55만원, 생활비 85만원, 저축 및 비상금 120만원으로 통장을 쪼개려고 합니다. 카카오뱅크나 토스를 활용해 자동이체 시스템을 매끄럽게 구축하는 5단계 가이드를 작성해줘.",
    badge: "추천 프롬프트",
  },
  {
    id: "prompt-2",
    title: "식비 & 카페 비용 30% 다이어트 노하우",
    category: "지출절약",
    description: "가장 큰 변동 지출인 외식, 배달음식, 카페 비용을 현실적으로 줄이는 실행 프롬프트입니다.",
    promptText: "이번 달 식비와 배달음식, 커피값으로 60만원이 넘게 나갔어. 사회 초년생이 스트레스 받지 않고 식비를 월 40만원 이하로 줄일 수 있는 현실적인 밀키트/도시락/밀프랩 전략 및 카페비 절약 팁을 알려줘.",
    badge: "지출 줄이기",
  },
  {
    id: "prompt-3",
    title: "신용카드 vs 체크카드 연말정산 황금 비율",
    category: "절세/연말정산",
    description: "신용카드 혜택도 챙기면서 소득공제율(체크카드 30%)을 극대화하는 세팅법을 안내받습니다.",
    promptText: "사회 초년생 연말정산 대비를 하려고 해. 총급여의 25%까지는 신용카드를 써서 포인트를 적립하고, 그 이후는 체크카드를 쓰는 전략에 대해 자세히 설명해줘. 실제 월 지출 90만원 기준 추천 카드 조합과 관리 팁도 적어줘.",
    badge: "절세 필살기",
  },
  {
    id: "prompt-4",
    title: "청년도약계좌 vs 청년주택드림청약 우선순위",
    category: "청년정책",
    description: "정부의 청년 우대 금융 정책 상품 중 나에게 가장 유용한 상품을 비교 분석합니다.",
    promptText: "청년도약계좌, 청년 주택드림 청약통장, 청년 내일채움공제 등 사회 초년생이 꼭 챙겨야 할 정부 우대 금융 상품 top 3를 비교해주고, 가입 조건과 납입 금액 우선순위를 정해줘.",
    badge: "정부 혜택",
  },
];

let dbSystemLogs = [
  { id: "log-1", message: "백엔드 데이터베이스 시스템 초기화 완료", timestamp: new Date().toISOString() },
  { id: "log-2", message: "AI 코치 통합 서비스 작동 중 (Gemini 3.6 Flash)", timestamp: new Date().toISOString() },
];

let systemNotice = "📢 [공지] 사회 초년생 가계부 시스템이 정상 가동 중입니다. 관리자 페이지에서 프롬프트 및 데이터를 관리할 수 있습니다.";

// Backend API Endpoints for Transactions & Profile & Admin
app.get("/api/transactions", (req, res) => {
  res.json({ transactions: dbTransactions });
});

app.post("/api/transactions", (req, res) => {
  const newTx = req.body;
  if (!newTx || !newTx.title || !newTx.amount) {
    return res.status(400).json({ error: "올바른 거래 데이터가 아닙니다." });
  }
  const created = {
    ...newTx,
    id: newTx.id || `tx-${Date.now()}`,
  };
  dbTransactions.unshift(created);
  dbSystemLogs.unshift({
    id: `log-${Date.now()}`,
    message: `새 거래 등록: ${created.title} (${created.amount.toLocaleString()}원)`,
    timestamp: new Date().toISOString(),
  });
  res.json({ success: true, transaction: created });
});

app.delete("/api/transactions/:id", (req, res) => {
  const { id } = req.params;
  const target = dbTransactions.find((t) => t.id === id);
  dbTransactions = dbTransactions.filter((t) => t.id !== id);
  if (target) {
    dbSystemLogs.unshift({
      id: `log-${Date.now()}`,
      message: `거래 삭제: ${target.title}`,
      timestamp: new Date().toISOString(),
    });
  }
  res.json({ success: true, remainingCount: dbTransactions.length });
});

app.get("/api/profile", (req, res) => {
  res.json({ profile: dbProfile });
});

app.post("/api/profile", (req, res) => {
  dbProfile = { ...dbProfile, ...req.body };
  dbSystemLogs.unshift({
    id: `log-${Date.now()}`,
    message: `유저 프로필 업데이트: 월급 ${(dbProfile.monthlySalary / 10000).toLocaleString()}만원, 목표 저축률 ${dbProfile.targetSavingsRate}%`,
    timestamp: new Date().toISOString(),
  });
  res.json({ success: true, profile: dbProfile });
});

app.get("/api/prompts", (req, res) => {
  res.json({ prompts: dbPrompts });
});

app.post("/api/prompts", (req, res) => {
  const { title, category, description, promptText, badge } = req.body;
  if (!title || !promptText) {
    return res.status(400).json({ error: "제목과 프롬프트 본문은 필수입니다." });
  }
  const newPrompt = {
    id: `prompt-${Date.now()}`,
    title,
    category: category || "통장쪼개기",
    description: description || "관리자가 추가한 AI 추천 질문 프롬프트입니다.",
    promptText,
    badge: badge || "관리자 추천",
  };
  dbPrompts.unshift(newPrompt);
  dbSystemLogs.unshift({
    id: `log-${Date.now()}`,
    message: `신규 AI 프롬프트 등록: ${title}`,
    timestamp: new Date().toISOString(),
  });
  res.json({ success: true, prompt: newPrompt });
});

app.delete("/api/prompts/:id", (req, res) => {
  const { id } = req.params;
  dbPrompts = dbPrompts.filter((p) => p.id !== id);
  dbSystemLogs.unshift({
    id: `log-${Date.now()}`,
    message: `프롬프트 삭제 (ID: ${id})`,
    timestamp: new Date().toISOString(),
  });
  res.json({ success: true, remainingCount: dbPrompts.length });
});

// Admin Statistics & Management API
app.get("/api/admin/stats", (req, res) => {
  const totalIncome = dbTransactions
    .filter((t) => t.type === "INCOME")
    .reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = dbTransactions
    .filter((t) => t.type === "EXPENSE")
    .reduce((sum, t) => sum + t.amount, 0);

  res.json({
    totalTransactionsCount: dbTransactions.length,
    totalIncome,
    totalExpense,
    promptsCount: dbPrompts.length,
    userProfile: dbProfile,
    systemNotice,
    logs: dbSystemLogs.slice(0, 20),
    serverUptimeSeconds: Math.floor(process.uptime()),
  });
});

app.post("/api/admin/notice", (req, res) => {
  const { notice } = req.body;
  if (notice) {
    systemNotice = notice;
    dbSystemLogs.unshift({
      id: `log-${Date.now()}`,
      message: `시스템 공지사항 변경`,
      timestamp: new Date().toISOString(),
    });
  }
  res.json({ success: true, systemNotice });
});

app.post("/api/admin/reset-data", (req, res) => {
  dbTransactions = [
    {
      id: "tx-1",
      title: "8월 월급 (기본급+수당)",
      amount: 2600000,
      type: "INCOME",
      category: "월급",
      paymentMethod: "계좌이체",
      date: "2026-08-25",
      memo: "회사 급여 입금",
    },
    {
      id: "tx-2",
      title: "청년도약계좌 적금 자동이체",
      amount: 700000,
      type: "EXPENSE",
      category: "저축/투자",
      paymentMethod: "계좌이체",
      date: "2026-08-26",
      memo: "정부 매칭금 포함 적금",
    },
  ];
  dbSystemLogs.unshift({
    id: `log-${Date.now()}`,
    message: "관리자에 의한 가계부 데이터 초기화 실행",
    timestamp: new Date().toISOString(),
  });
  res.json({ success: true, message: "초기화되었습니다." });
});

// API 1: Health Check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// API 2: AI Financial Coach / Prompt Advisor
app.post("/api/ai/coach", async (req, res) => {
  try {
    const { prompt, context } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: "프롬프트 내용이 필요합니다." });
    }

    const ai = getGemini();
    const systemInstruction = `
너는 대한민국 사회 초년생(직장 1~3년차)을 전담하는 '친절하고 스마트한 AI 자산관리 코치'야.
사용자의 질문이나 프롬프트에 맞춰 실용적이고 따뜻하며 정확한 금융 자문을 제공해줘.

[상담 원칙]
1. 사회 초년생의 현실적인 상황(월급 200~350만원, 주거비, 통신비, 식비, 비상금 마련 등)에 공감하며 조언해.
2. 전문 용어(예: 청년도약계좌, 연말정산 세액공제, 통장 쪼개기, 체크카드 vs 신용카드, CMA)를 쉽게 풀어서 설명해.
3. 구체적인 수치 예시(예: 월급 250만원 기준 50% 저축시 125만원 등)를 들어 이해를 도와.
4. 가급적 가독성 높은 마크다운 형식(소제목, 불릿 포인트, 중요 수치 강조)으로 작성해.

[현재 사용자 가계부 요약 데이터 (참고용)]:
${context ? JSON.stringify(context, null, 2) : "없음"}
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    return res.json({ answer: response.text });
  } catch (error: any) {
    console.error("AI Coach Error:", error);
    return res.status(500).json({
      error: error.message || "AI 코치 답변 생성 중 오류가 발생했습니다.",
    });
  }
});

// API 3: Smart Receipt/SMS Parser to Transaction JSON
app.post("/api/ai/parse-text", async (req, res) => {
  try {
    const { text } = req.body;
    if (!text || typeof text !== "string") {
      return res.status(400).json({ error: "분석할 텍스트가 없습니다." });
    }

    const ai = getGemini();
    const prompt = `다음 텍스트나 카드 문자, 영수증 내역에서 가계부 거래 항목을 추출해줘:
"${text}"

카테고리는 다음 중 하나로 분류해줘:
[식비/카페, 대중교통/차량, 주거/공과금, 통신비, 문화/구독, 쇼핑/의류, 경조사/모임, 자기계발/건강, 기타 지출, 월급, 수입]
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: "사용처 또는 내역 제목" },
            amount: { type: Type.NUMBER, description: "금액 (원 단위, 숫자)" },
            type: { type: Type.STRING, description: "'EXPENSE' 또는 'INCOME'" },
            category: { type: Type.STRING, description: "분류 카테고리" },
            paymentMethod: { type: Type.STRING, description: "결제수단 (체크카드, 신용카드, 현금/계좌이체 등)" },
            date: { type: Type.STRING, description: "날짜 (YYYY-MM-DD 형식, 안 적혀있으면 오늘 날짜)" },
            memo: { type: Type.STRING, description: "추가 메모 또는 분석 요약" },
          },
          required: ["title", "amount", "type", "category"],
        },
      },
    });

    const parsedData = JSON.parse(response.text || "{}");
    return res.json({ transaction: parsedData });
  } catch (error: any) {
    console.error("Parse Text Error:", error);
    return res.status(500).json({
      error: error.message || "텍스트 파싱 중 오류가 발생했습니다.",
    });
  }
});

// API 4: Generate Personalized Financial Prompts for Social Newcomers
app.post("/api/ai/generate-prompt", async (req, res) => {
  try {
    const { monthlySalary, savingsGoal, concerns } = req.body;

    const ai = getGemini();
    const prompt = `사회 초년생 맞춤형 금융 프롬프트 패키지를 생성해줘.
- 월 수입: ${monthlySalary ? monthlySalary + "만원" : "미정"}
- 목표: ${savingsGoal || "통장 쪼개기 및 비상금 마련"}
- 고민사항: ${concerns || "지출 관리가 잘 안 됨"}

사회 초년생이 AI와 대화할 때 그대로 복사해서 쓸 수 있는 '고품질 AI 금융 질문 프롬프트' 4개를 만들어줘.
각 프롬프트는 아래 목적에 맞아야 해:
1. 통장 쪼개기 비율 맞춤 설계 프롬프트
2. 연말정산 및 절세 카드 조합 프롬프트
3. 불필요 고정 지출 & OTT 구독 다이어트 프롬프트
4. 사회 초년생 우대 청년 금융 상품(청년도약계좌 등) 추천 프롬프트`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            prompts: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING, description: "프롬프트 제목" },
                  tag: { type: Type.STRING, description: "태그 (예: 통장쪼개기, 절세, 지출줄이기, 금융상품)" },
                  description: { type: Type.STRING, description: "이 프롬프트를 쓰면 얻을 수 있는 이점" },
                  promptText: { type: Type.STRING, description: "AI에게 보낼 질문 문장" },
                },
                required: ["title", "tag", "description", "promptText"],
              },
            },
            overallTip: { type: Type.STRING, description: "사회 초년생을 위한 핵심 한 줄 금융 가이드" },
          },
          required: ["prompts", "overallTip"],
        },
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    return res.json(parsed);
  } catch (error: any) {
    console.error("Generate Prompt Error:", error);
    return res.status(500).json({
      error: error.message || "프롬프트 생성 오류",
    });
  }
});

// Vite Middleware Integration
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`사회 초년생 가계부 서버가 http://localhost:${PORT} 에서 실행 중입니다.`);
  });
}

startServer();
