import { NextRequest, NextResponse } from "next/server";
import { getPurchasesAndSubscriptions, getPurchaseById } from "@/lib/store";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const { purchases, subscriptions } = await getPurchasesAndSubscriptions();
  const purchase = getPurchaseById(purchases, params.id);

  if (!purchase) {
    return NextResponse.json({ error: "購入履歴が見つかりません。" }, { status: 404 });
  }

  const subscription = subscriptions.find((s) => s.purchaseId === purchase.purchaseId) ?? null;

  return NextResponse.json({ purchase, subscription });
}
