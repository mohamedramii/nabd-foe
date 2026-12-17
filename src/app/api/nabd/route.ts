// يستقبل الإجابة ويمررها إلى Google Sheet عبر Apps Script. الرابط والرمز على الخادم فقط.
// لا يُحفظ ولا يُرسل: وقت، أو عنوان شبكة، أو نوع جهاز.
import { NextResponse } from "next/server";
import { agree, CYCLE } from "@/content/nabd";

export const runtime = "nodejs";
export const maxDuration = 30;

const fail = (error: string, status: number) => NextResponse.json({ ok: false, error }, { status });

export async function POST(req: Request) {
  const url = process.env.NABD_SCRIPT_URL;
  const token = process.env.NABD_TOKEN;
  if (!url || !token) return fail("لم يُفتح الاستبيان بعد.", 503);

  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!b) return fail("تعذّرت قراءة الإجابات.", 400);
  const rawAnswers = [b.q1, b.q2, b.q3, b.q4, b.q5, b.q6];
  const answers = rawAnswers.map((value) => agree.find((option) => option.v === value)?.t ?? null);
  if (answers.some((answer) => answer === null)) return fail("بعض الأسئلة لم يُجب عنها.", 400);

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token,
        cycle: CYCLE,
        answers,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(25000),
    });
    const out = (await res.json()) as { ok?: boolean };
    if (!out.ok) throw new Error("rejected");
    return NextResponse.json({ ok: true });
  } catch {
    return fail("لم تُحفظ إجاباتك. حاول مرة أخرى.", 502);
  }
}
