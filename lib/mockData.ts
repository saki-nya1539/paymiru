import { Purchase, Subscription, Budget, Category } from "@/types";

/**
 * 本来はアプリペイの「購入履歴取得API」から取得するデータ。
 * このリポジトリではAPIキーがない状態でも動作確認できるよう、
 * 実行時の日付を基準にそれらしいダミーデータを生成する。
 */

const CATEGORIES: Category[] = [
  "ゲーム課金",
  "サブスクリプション",
  "電子書籍",
  "音楽・動画配信",
  "学習・自己投資",
  "その他",
];

const ITEMS: { appName: string; itemName: string; category: Category; amount: number }[] = [
  { appName: "ゲームA", itemName: "スタミナ回復アイテム", category: "ゲーム課金", amount: 480 },
  { appName: "ゲームA", itemName: "ガチャチケット10連", category: "ゲーム課金", amount: 3000 },
  { appName: "ゲームB", itemName: "月間パス", category: "ゲーム課金", amount: 980 },
  { appName: "電子書籍アプリB", itemName: "単行本1冊", category: "電子書籍", amount: 660 },
  { appName: "電子書籍アプリB", itemName: "雑誌1冊", category: "電子書籍", amount: 550 },
  { appName: "マンガ読み放題プラン", itemName: "月額プラン", category: "サブスクリプション", amount: 980 },
  { appName: "音声配信プレミアム", itemName: "月額プラン", category: "サブスクリプション", amount: 600 },
  { appName: "動画配信サービスC", itemName: "月額プラン", category: "音楽・動画配信", amount: 1490 },
  { appName: "学習アプリD", itemName: "月額プラン", category: "学習・自己投資", amount: 1200 },
  { appName: "占い・診断アプリ", itemName: "鑑定チケット", category: "その他", amount: 300 },
];

function pseudoRandom(seed: number): number {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

function formatMonth(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

/** 直近8ヶ月分の購入履歴ダミーデータを生成する */
export function generatePurchases(): Purchase[] {
  const purchases: Purchase[] = [];
  const now = new Date();
  let seed = 1;

  for (let monthOffset = 7; monthOffset >= 0; monthOffset--) {
    const monthDate = new Date(now.getFullYear(), now.getMonth() - monthOffset, 1);
    const purchaseCountThisMonth = 4 + Math.floor(pseudoRandom(seed++) * 4); // 4〜7件/月

    // 当月は「今日」より先の日付にならないよう、選べる最終日を今日までに制限する
    const isCurrentMonth = monthOffset === 0;
    const maxDay = isCurrentMonth ? now.getDate() : 27;

    for (let i = 0; i < purchaseCountThisMonth; i++) {
      const item = ITEMS[Math.floor(pseudoRandom(seed++) * ITEMS.length)];
      const day = 1 + Math.floor(pseudoRandom(seed++) * Math.max(1, maxDay));
      const purchasedAt = new Date(monthDate.getFullYear(), monthDate.getMonth(), day);
      const isSubscription = item.category === "サブスクリプション";

      purchases.push({
        purchaseId: `p_${monthOffset}_${i}`,
        appName: item.appName,
        itemName: item.itemName,
        category: item.category,
        amount: item.amount,
        purchasedAt: purchasedAt.toISOString(),
        isSubscription,
      });
    }
  }

  return purchases.sort(
    (a, b) => new Date(b.purchasedAt).getTime() - new Date(a.purchasedAt).getTime()
  );
}

/** 更新間近のサブスクリプションのダミーデータを生成する */
export function generateSubscriptions(purchases: Purchase[]): Subscription[] {
  const now = new Date();
  const subscriptionItems = ITEMS.filter((i) => i.category === "サブスクリプション" || i.category === "音楽・動画配信" || i.category === "学習・自己投資");

  return subscriptionItems.map((item, index) => {
    const daysUntilRenewal = [3, 9, 14, 21][index % 4];
    const renewalDate = new Date(now);
    renewalDate.setDate(renewalDate.getDate() + daysUntilRenewal);

    const relatedPurchase = purchases.find((p) => p.appName === item.appName);

    return {
      subscriptionId: `s_${index}`,
      purchaseId: relatedPurchase?.purchaseId ?? `p_unknown_${index}`,
      serviceName: item.appName,
      renewalDate: renewalDate.toISOString(),
      amount: item.amount,
      status: "active" as const,
    };
  });
}

export function getBudget(): Budget {
  const now = new Date();
  return {
    month: formatMonth(now),
    limitAmount: 12000,
  };
}
