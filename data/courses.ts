export type StudyMode = "10m" | "30m" | "60m";

export type BlockType =
  | "heading"
  | "paragraph"
  | "highlight"
  | "example"
  | "warning"
  | "tip"
  | "story"
  | "checklist"
  | "quiz"
  | "summary"
  | "next";

export type CourseBlockContent = string | string[] | QuizItem[] | {
  text?: string;
  items?: string[];
  questions?: QuizItem[];
};

export type CourseBlock = {
  id: string;
  orderNo: number;
  type: BlockType;
  title?: string;
  content: CourseBlockContent;
  updatedAt?: string;
};

export type QuizItem = {
  question: string;
  answer: string;
};

export type CourseDay = {
  dayNumber: number;
  title: string;
  summary: string;
  blocks: CourseBlock[];
  updatedAt?: string;
};

export type CoursePlan = {
  studyMode: StudyMode;
  dailyMinutes: number;
  estimatedDays: number;
  description: string;
  days: CourseDay[];
  updatedAt?: string;
};

export type Course = {
  id: string;
  title: string;
  slug: string;
  description: string;
  difficulty: "입문" | "초급" | "중급";
  category: string;
  thumbnail: string;
  plans: CoursePlan[];
  updatedAt?: string;
};

const stockDays10m: CourseDay[] = [
  {
    dayNumber: 1,
    title: "주식은 회사의 조각입니다",
    summary: "주식의 가장 기본 개념을 회사 소유권 관점에서 이해합니다.",
    blocks: [
      { id: "stock-10-1-1", orderNo: 1, type: "highlight", title: "오늘의 목표", content: ["주식의 뜻 이해하기", "주주가 된다는 의미 알기", "주가가 움직이는 큰 이유 파악하기"] },
      { id: "stock-10-1-2", orderNo: 2, type: "story", title: "쉽게 생각해보기", content: "친구 4명이 카페를 열기 위해 각각 돈을 냈다고 생각해보세요. 카페가 잘되면 이익을 나눌 수 있고, 카페 가치가 오르면 내가 가진 지분의 가치도 올라갑니다. 주식은 이 구조를 훨씬 큰 회사에 적용한 것입니다." },
      { id: "stock-10-1-3", orderNo: 3, type: "paragraph", title: "주식의 핵심", content: "주식은 회사가 자금을 모으기 위해 발행하는 소유권의 일부입니다. 주식을 산다는 것은 단순히 숫자를 사고파는 것이 아니라, 그 회사의 일부를 보유하는 행위입니다." },
      { id: "stock-10-1-4", orderNo: 4, type: "warning", title: "초보자가 많이 하는 실수", content: "주식을 복권처럼 생각하는 것입니다. 주식은 가격이 오를 수도 있지만, 그 뒤에는 회사의 실적, 성장 가능성, 시장 심리, 금리 같은 요인이 함께 작용합니다." },
      { id: "stock-10-1-5", orderNo: 5, type: "summary", title: "오늘의 핵심", content: "주식은 회사의 일부를 소유하는 증표이며, 주가는 회사 가치와 사람들의 기대가 함께 반영된 결과입니다." },
      { id: "stock-10-1-6", orderNo: 6, type: "quiz", title: "복습 퀴즈", content: [
        { question: "주식을 산다는 것은 무엇을 보유한다는 뜻일까요?", answer: "회사의 일부 소유권을 보유한다는 뜻입니다." },
        { question: "주가는 회사 실적만으로 움직일까요?", answer: "아닙니다. 기대, 금리, 시장 심리 등도 영향을 줍니다." },
        { question: "주식을 복권처럼 보면 위험한 이유는 무엇일까요?", answer: "기업 가치와 위험을 보지 않고 가격 변동만 쫓게 되기 때문입니다." }
      ] },
      { id: "stock-10-1-7", orderNo: 7, type: "next", title: "내일은", content: "주가가 왜 오르고 내리는지 수요와 공급 관점에서 알아봅니다." }
    ]
  },
  {
    dayNumber: 2,
    title: "주가는 왜 오르고 내릴까?",
    summary: "수요와 공급, 기대감, 실적이 주가에 미치는 영향을 배웁니다.",
    blocks: [
      { id: "stock-10-2-1", orderNo: 1, type: "highlight", title: "오늘의 목표", content: ["주가 변동 원리 이해하기", "수요와 공급 개념 연결하기", "뉴스와 기대감의 영향 알기"] },
      { id: "stock-10-2-2", orderNo: 2, type: "example", title: "실생활 예시", content: "한정판 운동화를 사고 싶은 사람이 많아지면 가격이 올라갑니다. 반대로 팔려는 사람은 많은데 사려는 사람이 적으면 가격은 내려갑니다. 주식도 기본적으로 같은 원리로 움직입니다." },
      { id: "stock-10-2-3", orderNo: 3, type: "paragraph", title: "주가를 움직이는 요인", content: "주가는 현재 실적뿐 아니라 미래에 대한 기대를 반영합니다. 좋은 실적이 나와도 이미 사람들이 예상했다면 주가가 크게 오르지 않을 수 있고, 아직 돈을 많이 벌지 못하는 회사도 미래 성장 기대가 크면 높은 가격을 받을 수 있습니다." },
      { id: "stock-10-2-4", orderNo: 4, type: "tip", title: "투자자의 관점", content: "뉴스를 볼 때는 '좋은 뉴스인가?'보다 '이미 가격에 반영됐는가?'를 함께 생각해야 합니다." },
      { id: "stock-10-2-5", orderNo: 5, type: "summary", title: "오늘의 핵심", content: "주가는 실적, 기대감, 수요와 공급이 함께 만든 결과입니다." },
      { id: "stock-10-2-6", orderNo: 6, type: "next", title: "내일은", content: "시가총액이 왜 주가보다 중요한지 알아봅니다." }
    ]
  },
  {
    dayNumber: 3,
    title: "주가보다 중요한 시가총액",
    summary: "기업의 크기를 판단할 때 주가만 보면 안 되는 이유를 이해합니다.",
    blocks: [
      { id: "stock-10-3-1", orderNo: 1, type: "highlight", title: "오늘의 목표", content: ["시가총액 개념 이해하기", "주가와 기업 크기의 차이 알기", "초보자의 착각 피하기"] },
      { id: "stock-10-3-2", orderNo: 2, type: "paragraph", title: "시가총액이란?", content: "시가총액은 현재 주가에 발행된 주식 수를 곱한 값입니다. 쉽게 말해 시장이 평가하는 회사 전체의 가격입니다." },
      { id: "stock-10-3-3", orderNo: 3, type: "example", title: "비교 예시", content: "A회사의 주가가 10만 원이고 B회사의 주가가 1만 원이어도, B회사의 주식 수가 훨씬 많다면 B회사가 더 큰 회사일 수 있습니다." },
      { id: "stock-10-3-4", orderNo: 4, type: "warning", title: "주의할 점", content: "주가가 낮다고 싸고, 주가가 높다고 비싼 것은 아닙니다. 기업 전체 가치인 시가총액을 함께 봐야 합니다." },
      { id: "stock-10-3-5", orderNo: 5, type: "summary", title: "오늘의 핵심", content: "기업의 크기를 볼 때는 주가보다 시가총액을 먼저 확인해야 합니다." },
      { id: "stock-10-3-6", orderNo: 6, type: "next", title: "내일은", content: "PER와 PBR 같은 가치평가 지표를 배울 준비를 합니다." }
    ]
  }
];

function expandPlan(days: CourseDay[], mode: StudyMode, estimatedDays: number, description: string): CoursePlan {
  const dailyMinutes = mode === "10m" ? 10 : mode === "30m" ? 30 : 60;
  return {
    studyMode: mode,
    dailyMinutes,
    estimatedDays,
    description,
    days: days.map((day) => ({
      ...day,
      title: mode === "10m" ? day.title : mode === "30m" ? `${day.title} + 핵심 사례` : `${day.title} + 실전 적용`,
      summary: mode === "10m" ? day.summary : `${day.summary} ${dailyMinutes}분 코스에서는 예시와 적용 관점을 더 깊게 다룹니다.`,
    })),
  };
}

const loanDays: CourseDay[] = [
  {
    dayNumber: 1,
    title: "대출은 미래 소득을 당겨 쓰는 일입니다",
    summary: "대출의 기본 개념과 원금, 이자, 상환의 의미를 이해합니다.",
    blocks: [
      { id: "loan-1-1", orderNo: 1, type: "highlight", title: "오늘의 목표", content: ["대출의 의미 이해하기", "원금과 이자 구분하기", "상환 부담 감각 익히기"] },
      { id: "loan-1-2", orderNo: 2, type: "story", title: "쉽게 설명하기", content: "대출은 은행이 공짜로 돈을 주는 것이 아닙니다. 지금 필요한 돈을 먼저 받고, 앞으로 벌 돈에서 조금씩 갚아나가는 약속입니다." },
      { id: "loan-1-3", orderNo: 3, type: "paragraph", title: "기본 구조", content: "대출에는 빌린 돈인 원금, 돈을 빌린 대가인 이자, 그리고 매달 갚는 방식인 상환 구조가 있습니다. 대출을 이해하려면 금리만 보는 것이 아니라 매달 실제로 나가는 돈을 함께 봐야 합니다." },
      { id: "loan-1-4", orderNo: 4, type: "warning", title: "초보자가 많이 하는 실수", content: "금리가 낮다는 말만 보고 대출을 결정하는 것입니다. 기간이 길어지면 총이자가 커질 수 있고, 상환 방식에 따라 매달 부담도 달라집니다." },
      { id: "loan-1-5", orderNo: 5, type: "summary", title: "오늘의 핵심", content: "대출은 미래 소득을 담보로 현재의 필요를 해결하는 금융 계약입니다." },
      { id: "loan-1-6", orderNo: 6, type: "next", title: "내일은", content: "금리가 실제 이자 부담에 어떤 영향을 주는지 알아봅니다." }
    ]
  },
  {
    dayNumber: 2,
    title: "금리 1% 차이가 무서운 이유",
    summary: "작아 보이는 금리 차이가 장기 대출에서 큰 차이를 만드는 이유를 배웁니다.",
    blocks: [
      { id: "loan-2-1", orderNo: 1, type: "highlight", title: "오늘의 목표", content: ["금리의 의미 이해하기", "기간과 이자의 관계 알기", "총상환액 관점 익히기"] },
      { id: "loan-2-2", orderNo: 2, type: "example", title: "실생활 예시", content: "100만 원을 빌릴 때의 1%와 3억 원을 30년 빌릴 때의 1%는 체감이 완전히 다릅니다. 금액이 크고 기간이 길수록 금리 차이는 훨씬 크게 느껴집니다." },
      { id: "loan-2-3", orderNo: 3, type: "tip", title: "확인 포인트", content: "대출을 볼 때는 금리, 대출기간, 상환방식, 중도상환수수료를 함께 확인해야 합니다." },
      { id: "loan-2-4", orderNo: 4, type: "summary", title: "오늘의 핵심", content: "대출에서는 금리보다 '금리 × 기간 × 원금'의 조합이 중요합니다." },
      { id: "loan-2-5", orderNo: 5, type: "next", title: "내일은", content: "원리금균등, 원금균등, 만기일시상환의 차이를 배웁니다." }
    ]
  },
  {
    dayNumber: 3,
    title: "상환 방식에 따라 부담이 달라집니다",
    summary: "대표적인 대출 상환 방식 3가지를 비교합니다.",
    blocks: [
      { id: "loan-3-1", orderNo: 1, type: "paragraph", title: "상환 방식이 중요한 이유", content: "같은 금액을 같은 금리로 빌려도 어떻게 갚느냐에 따라 매달 부담과 총이자가 달라집니다." },
      { id: "loan-3-2", orderNo: 2, type: "checklist", title: "대표 상환 방식", content: ["원리금균등: 매달 비슷한 금액을 갚는 방식", "원금균등: 원금을 일정하게 갚아 초기 부담이 큰 방식", "만기일시상환: 기간 중 이자만 내다가 만기에 원금을 갚는 방식"] },
      { id: "loan-3-3", orderNo: 3, type: "warning", title: "주의할 점", content: "월 납입금이 낮아 보인다고 무조건 좋은 방식은 아닙니다. 만기에 큰 원금을 갚아야 할 수도 있습니다." },
      { id: "loan-3-4", orderNo: 4, type: "summary", title: "오늘의 핵심", content: "대출은 금리뿐 아니라 상환 방식까지 봐야 진짜 부담을 알 수 있습니다." }
    ]
  }
];

const capitalismDays: CourseDay[] = [
  {
    dayNumber: 1,
    title: "자본주의는 돈이 흐르는 시스템입니다",
    summary: "자본주의를 단순한 돈벌이가 아니라 사회가 움직이는 구조로 이해합니다.",
    blocks: [
      { id: "cap-1-1", orderNo: 1, type: "highlight", title: "오늘의 목표", content: ["자본주의의 기본 구조 이해하기", "돈과 생산의 관계 알기", "왜 자산이 중요한지 감 잡기"] },
      { id: "cap-1-2", orderNo: 2, type: "story", title: "쉽게 설명하기", content: "자본주의에서는 사람들이 필요한 물건과 서비스를 만들고, 시장에서 교환하며, 그 과정에서 돈이 흐릅니다. 돈은 단순한 종이가 아니라 사람들의 시간, 노동, 기술, 신뢰를 교환하는 도구입니다." },
      { id: "cap-1-3", orderNo: 3, type: "paragraph", title: "핵심 구조", content: "자본주의에서는 더 많은 가치를 만든 사람이나 기업이 더 많은 보상을 받을 가능성이 커집니다. 그래서 노동, 사업, 투자, 자산이라는 개념이 중요해집니다." },
      { id: "cap-1-4", orderNo: 4, type: "summary", title: "오늘의 핵심", content: "자본주의는 돈 자체보다 가치가 만들어지고 이동하는 방식을 이해하는 것이 중요합니다." },
      { id: "cap-1-5", orderNo: 5, type: "next", title: "내일은", content: "노동소득과 자본소득의 차이를 알아봅니다." }
    ]
  },
  {
    dayNumber: 2,
    title: "노동소득과 자본소득의 차이",
    summary: "일해서 버는 돈과 자산이 벌어오는 돈의 차이를 이해합니다.",
    blocks: [
      { id: "cap-2-1", orderNo: 1, type: "example", title: "실생활 예시", content: "내가 직접 카페에서 일해 받는 월급은 노동소득입니다. 반대로 내가 소유한 카페가 직원과 시스템으로 운영되어 이익을 만든다면 자본소득에 가까워집니다." },
      { id: "cap-2-2", orderNo: 2, type: "paragraph", title: "왜 중요한가?", content: "노동소득은 내가 멈추면 소득도 멈추기 쉽습니다. 자본소득은 자산이나 시스템이 움직이기 때문에 장기적으로 시간의 자유와 연결됩니다." },
      { id: "cap-2-3", orderNo: 3, type: "warning", title: "주의할 점", content: "자본소득은 공짜 돈이 아닙니다. 자산을 만들기 위한 시간, 리스크, 공부, 인내가 필요합니다." },
      { id: "cap-2-4", orderNo: 4, type: "summary", title: "오늘의 핵심", content: "경제적 자유를 이해하려면 노동소득과 자본소득의 차이를 먼저 알아야 합니다." }
    ]
  },
  {
    dayNumber: 3,
    title: "인플레이션은 조용한 가격 변화입니다",
    summary: "물가 상승이 생활과 자산에 어떤 영향을 주는지 배웁니다.",
    blocks: [
      { id: "cap-3-1", orderNo: 1, type: "paragraph", title: "인플레이션이란?", content: "인플레이션은 시간이 지나면서 전반적인 물가가 오르는 현상입니다. 같은 돈으로 살 수 있는 물건이 줄어드는 것이기도 합니다." },
      { id: "cap-3-2", orderNo: 2, type: "example", title: "실생활 예시", content: "예전에는 1만 원으로 점심 두 끼를 먹을 수 있었지만, 지금은 한 끼도 빠듯할 수 있습니다. 돈의 숫자는 그대로지만 구매력은 달라진 것입니다." },
      { id: "cap-3-3", orderNo: 3, type: "tip", title: "자산 관점", content: "현금만 보유하면 안정적으로 보일 수 있지만, 장기적으로는 구매력이 줄어들 수 있습니다. 그래서 사람들은 생산적인 자산을 공부합니다." },
      { id: "cap-3-4", orderNo: 4, type: "summary", title: "오늘의 핵심", content: "인플레이션은 돈의 숫자가 아니라 구매력을 기준으로 봐야 이해할 수 있습니다." }
    ]
  }
];

export const courses: Course[] = [
  {
    id: "course-stock-basic",
    title: "주식의 기초",
    slug: "stock-basic",
    description: "주식을 처음 배우는 사람을 위한 입문 과정입니다. 주식의 의미, 주가, 시가총액, 가치평가, 투자 실수까지 차근차근 배웁니다.",
    difficulty: "입문",
    category: "투자 기초",
    thumbnail: "/thumbnails/stock-basic.png",
    plans: [
      expandPlan(stockDays10m, "10m", 53, "하루 10분씩 부담 없이 주식 개념을 쌓는 코스입니다."),
    ],
  },
  {
    id: "course-loan-basic",
    title: "대출의 기초",
    slug: "loan-basic",
    description: "대출을 처음 접하는 사람을 위해 원금, 이자, 금리, 상환 방식, 신용 관리까지 쉽게 설명하는 과정입니다.",
    difficulty: "입문",
    category: "금융 생활",
    thumbnail: "/thumbnails/loan-basic.png",
    plans: [
      expandPlan(loanDays, "10m", 35, "대출의 핵심 개념을 하루 10분씩 천천히 익히는 코스입니다."),
    ],
  },
  {
    id: "course-capitalism-basic",
    title: "자본주의의 이해",
    slug: "capitalism-basic",
    description: "돈, 노동, 자본, 인플레이션, 자산 형성의 기본 원리를 초보자 눈높이에서 배우는 과정입니다.",
    difficulty: "입문",
    category: "경제 기초",
    thumbnail: "/thumbnails/capitalism-basic.png",
    plans: [
      expandPlan(capitalismDays, "10m", 40, "자본주의의 큰 흐름을 하루 10분씩 이해하는 코스입니다."),
    ],
  },
];

export function getCourseBySlug(slug: string) {
  return courses.find((course) => course.slug === slug);
}

export function getPlan(courseSlug: string, mode: StudyMode) {
  const course = getCourseBySlug(courseSlug);
  return course?.plans.find((plan) => plan.studyMode === mode);
}

export function getCourseDay(courseSlug: string, mode: StudyMode, dayNumber: number) {
  const plan = getPlan(courseSlug, mode);
  return plan?.days.find((day) => day.dayNumber === dayNumber);
}

export const studyModeLabel: Record<StudyMode, string> = {
  "10m": "하루 10분",
  "30m": "하루 30분",
  "60m": "하루 1시간",
};
