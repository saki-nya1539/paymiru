import { NextRequest, NextResponse } from "next/server";
import { getBudgetLimit, setBudgetLimit } from "@/lib/store";

export async function GET() {
  return NextResponse.json({ limitAmount: getBudgetLimit() });
}

export async function PATCH(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const amount = Number(body?.limitAmount);

  if (!Number.isFinite(amount) || amount < 0) {
    return NextResponse.json({ error: "予算額は0以上の数値で指定してください。" }, { status: 400 });
  }

  const limitAmount = setBudgetLimit(amount);
  return NextResponse.json({ limitAmount });
}
