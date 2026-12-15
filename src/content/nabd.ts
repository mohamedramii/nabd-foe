// مبادرة نبض الجهاز. الأسئلة ١–٥ والسؤال المفتوح بنصّها من «قياس الأثر» §١١، ولا تتغيّر بين الدورات حتى تُقارن النتائج.
export const CYCLE = "2026-12"; // اسم الدورة: يتغيّر مع كل دورة جديدة فقط

export const agree = [
  { v: 5, t: "أوافق بشدة" },
  { v: 4, t: "أوافق" },
  { v: 3, t: "محايد" },
  { v: 2, t: "لا أوافق" },
  { v: 1, t: "لا أوافق بشدة" },
];

export const places = ["موقع ميداني", "مقر إداري"];

export const barriers = [
  "إجراءات طويلة أو متكررة",
  "تداخل في الاختصاصات",
  "نقص في أدوات العمل",
  "أسلوب الإدارة المباشرة",
  "ظروف السكن أو الانتقال",
  "لا يوجد ما يعوقني",
];

export type Key = "place" | "q1" | "q2" | "q3" | "q4" | "q5" | "barrier" | "comment";
export type Step = { key: Key; kind: "agree" | "scale" | "pick" | "text"; q: string; hint?: string; options?: string[]; optional?: boolean };

export const steps: Step[] = [
  { key: "q1", kind: "agree", q: "أشعر أن جهة عملي تهتم بي وبظروفي." },
  { key: "q2", kind: "agree", q: "إذا مررت بظرف طارئ، أعرف إلى من أتوجه وأثق أنني سأجد مساندة." },
  { key: "q3", kind: "agree", q: "خلال الشهر الماضي، شغلتني همومي المالية أثناء العمل." },
  { key: "q4", kind: "agree", q: "خلال الأسبوعين الماضيين، قدّر أحدٌ عملي أو شكرني عليه." },
  { key: "q5", kind: "scale", q: "ما مدى احتمال أن تنصح قريبًا أو صديقًا بالعمل هنا؟" },
  { key: "barrier", kind: "pick", q: "ما أكثر شيء يعوق إنجازك في العمل؟", options: barriers, optional: true },
  { key: "place", kind: "pick", q: "أين تعمل؟", hint: "لا نسأل عن اسم الموقع.", options: places, optional: true },
  { key: "comment", kind: "text", q: "ما الشيء الواحد الذي لو تغيّر لتحسّن يومك في العمل؟", hint: "لا تكتب اسمك أو ما يدل عليك. تُحفظ إجابتك هنا منفصلة عن باقي إجاباتك.", optional: true },
];
export const COMMENT_MAX = 500;
