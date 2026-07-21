import { NextResponse } from "next/server";
import { getPurchasesAndSubscriptions, getBudgetLimit } from "@/lib/store";

// 予算編集や履歴の状態変化を毎回反映させるため、静的最適化を無効化する
export const dynamic = "force-dynamic";

/**
 * アプリペイの購入履歴取得APIを呼び出し、取得したデータを返す
 * （システム構成図の「購入データ同期バッチ」に相当する部分）。
 *
 * - .env.local に APPPAY_API_BASE_URL / APPPAY_API_KEY が設定されていれば実APIを呼びに行く
 * - 未設定の場合、または実APIの呼び出しに失敗した場合は、開発・デモ用のモックデータにフォールバックする
 * - 取得したデータはサーバー上のインメモリストア（lib/store.ts）にキャッシュされ、
 *   予算編集や購入履歴詳細ページの参照元IDと整合するようにしている
 */
export async function GET() {
  const { purchases, subscriptions, source } = await getPurchasesAndSubscriptions();
  const now = new Date();
  const budget = {
    month: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`,
    limitAmount: getBudgetLimit(),
  };

  return NextResponse.json({ purchases, subscriptions, budget, source });
}
