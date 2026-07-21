import { Purchase, Subscription, Category } from "@/types";

/**
 * アプリペイ 購入履歴取得API のクライアント。
 *
 * ⚠️ 実際のエンドポイントURL・認証方式・レスポンス形式が
 * 共有されたら、このファイル（特に fetchUrl の組み立てと mapToPurchases）を
 * 実仕様に合わせて書き換えてください。現状は「環境変数が設定されていれば
 * 実APIを叩きに行く」という土台だけを用意した状態です。
 */

interface AppPayCredentials {
  baseUrl: string;
  apiKey: string;
}

function getCredentials(): AppPayCredentials | null {
  const baseUrl = process.env.APPPAY_API_BASE_URL;
  const apiKey = process.env.APPPAY_API_KEY;

  if (!baseUrl || !apiKey) {
    return null;
  }
  return { baseUrl, apiKey };
}

/** APIキーが設定されているかどうか（＝実APIを試すべきかどうか）を返す */
export function hasAppPayCredentials(): boolean {
  return getCredentials() !== null;
}

/**
 * 実際のアプリペイAPIレスポンスの想定形（TODO: 本番仕様が分かり次第修正）。
 * 現時点ではプレースホルダーの型。
 */
interface RawAppPayPurchase {
  id: string;
  app_name: string;
  item_name: string;
  category?: string;
  amount: number;
  purchased_at: string;
  is_subscription?: boolean;
}

function mapCategory(raw?: string): Category {
  const known: Category[] = [
    "ゲーム課金",
    "サブスクリプション",
    "電子書籍",
    "音楽・動画配信",
    "学習・自己投資",
    "その他",
  ];
  return (known.find((c) => c === raw) ?? "その他") as Category;
}

function mapToPurchases(raw: RawAppPayPurchase[]): Purchase[] {
  return raw.map((r) => ({
    purchaseId: r.id,
    appName: r.app_name,
    itemName: r.item_name,
    category: mapCategory(r.category),
    amount: r.amount,
    purchasedAt: r.purchased_at,
    isSubscription: !!r.is_subscription,
  }));
}

/**
 * 実APIから購入履歴を取得する。
 * 認証情報が未設定、または通信・パースに失敗した場合は null を返す
 * （呼び出し側でモックデータへのフォールバックを行う）。
 */
export async function fetchPurchasesFromAppPay(): Promise<Purchase[] | null> {
  const credentials = getCredentials();
  if (!credentials) return null;

  try {
    // TODO: 実際のパス・クエリパラメータに合わせて修正する
    const res = await fetch(`${credentials.baseUrl}/v1/purchases`, {
      headers: {
        Authorization: `Bearer ${credentials.apiKey}`,
        Accept: "application/json",
      },
      // アプリペイ側のデータ更新頻度に合わせてキャッシュ戦略を調整する
      cache: "no-store",
    });

    if (!res.ok) {
      console.error(`[apppayClient] APIエラー: status=${res.status}`);
      return null;
    }

    const json = await res.json();
    // TODO: 実レスポンスの入れ物のキー名（例: json.data など）に合わせて修正する
    const rawPurchases: RawAppPayPurchase[] = json.purchases ?? json.data ?? json;

    return mapToPurchases(rawPurchases);
  } catch (error) {
    console.error("[apppayClient] 実APIの呼び出しに失敗しました。モックデータにフォールバックします。", error);
    return null;
  }
}

/**
 * サブスクリプション情報も購入履歴API側に含まれる想定だが、
 * 現時点では別途モックのロジック（更新日の抽出）で代替している。
 * 実API仕様が判明次第、ここも実装する。
 */
export function deriveSubscriptionsPlaceholder(): Subscription[] | null {
  return null;
}
