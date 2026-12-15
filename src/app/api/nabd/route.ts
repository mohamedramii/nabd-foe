// يستقبل الإجابة ويمررها إلى Google Sheet عبر Apps Script. الرابط والرمز على الخادم فقط.
// لا يُحفظ ولا يُرسل: وقت، أو عنوان شبكة، أو نوع جهاز.
import { NextResponse } from "next/server";
import { barriers, places, COMMENT_MAX, CYCLE } from "@/content/nabd";

export const runtime = "nodejs";
export const maxDuration = 30;

const int = (v: unknown, min: number, max: number) => (Number.isInteger(v) && (v as number) >= min && (v as number) <= max ? (v as number) : null);
const fail = (error: string, status: number) => NextResponse.json({ ok: false, error }, { status });

export async function POST(req: Request) {
  const url = process.env.NABD_SCRIPT_URL;
  const token = process.env.NABD_TOKEN;
  if (!url || !token) return fail("لم يُفتح الاستبيان بعد.", 503);

  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!b) return fail("تعذّرت قراءة الإجابات.", 400);
  const answers = [int(b.q1, 1, 5), int(b.q2, 1, 5), int(b.q3, 1, 5), int(b.q4, 1, 5), int(b.q5, 0, 10)];
  if (answers.includes(null)) return fail("بعض الأسئلة لم يُجب عنها.", 400);

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token,
        cycle: CYCLE,
        answers,
        barrier: barriers.includes(b.barrier as string) ? b.barrier : "",
        place: places.includes(b.place as string) ? b.place : "",
        comment: typeof b.comment === "string" ? b.comment.trim().slice(0, COMMENT_MAX) : "",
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
