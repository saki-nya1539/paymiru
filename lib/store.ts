import { Purchase, Subscription, NotificationSettings, Profile } from "@/types";
import { generatePurchases, generateSubscriptions } from "@/lib/mockData";
import { fetchPurchasesFromAppPay, hasAppPayCredentials } from "@/lib/apppayClient";

/**
 * サーバー上の簡易インメモリストア。
 *
 * 本来はDB（ER図参照）に保存するデータだが、練習用リポジトリでは
 * Node.jsプロセスのメモリ上に保持するだけの簡易実装にしている。
 * サーバーを再起動すると内容はリセットされる。
 *
 * globalThis に載せているのは、Next.jsの開発サーバーがモジュールを
 * ホットリロードしても値が消えないようにするため。
 */

interface Store {
  purchases: Purchase[] | null;
  subscriptions: Subscription[] | null;
  dataSource: "apppay" | "mock";
  budgetLimit: number;
  notificationSettings: NotificationSettings;
  profile: Profile;
}

const globalForStore = globalThis as unknown as { __paymiruStore?: Store };

function createDefaultStore(): Store {
  return {
    purchases: null,
    subscriptions: null,
    dataSource: "mock",
    budgetLimit: 12000,
    notificationSettings: {
      renewalReminder: true,
      budgetAlert: true,
    },
    profile: {
      name: "田中さくら",
      email: "demo@paymiru.app",
    },
  };
}

function getStore(): Store {
  if (!globalForStore.__paymiruStore) {
    globalForStore.__paymiruStore = createDefaultStore();
  }
  return globalForStore.__paymiruStore;
}

/** 購入履歴・サブスク情報を取得する（初回のみ生成し、以降はキャッシュを返す） */
export async function getPurchasesAndSubscriptions(): Promise<{
  purchases: Purchase[];
  subscriptions: Subscription[];
  source: "apppay" | "mock";
}> {
  const store = getStore();

  if (store.purchases && store.subscriptions) {
    return { purchases: store.purchases, subscriptions: store.subscriptions, source: store.dataSource };
  }

  let purchases: Purchase[] | null = null;
  let source: "apppay" | "mock" = "mock";

  if (hasAppPayCredentials()) {
    purchases = await fetchPurchasesFromAppPay();
    if (purchases) source = "apppay";
  }

  if (!purchases) {
    purchases = generatePurchases();
  }

  const subscriptions = generateSubscriptions(purchases);

  store.purchases = purchases;
  store.subscriptions = subscriptions;
  store.dataSource = source;

  return { purchases, subscriptions, source };
}

export function getPurchaseById(purchases: Purchase[], id: string): Purchase | undefined {
  return purchases.find((p) => p.purchaseId === id);
}

export function getBudgetLimit(): number {
  return getStore().budgetLimit;
}

export function setBudgetLimit(amount: number): number {
  const store = getStore();
  store.budgetLimit = Math.max(0, Math.round(amount));
  return store.budgetLimit;
}

export function getNotificationSettings(): NotificationSettings {
  return getStore().notificationSettings;
}

export function updateNotificationSettings(partial: Partial<NotificationSettings>): NotificationSettings {
  const store = getStore();
  store.notificationSettings = { ...store.notificationSettings, ...partial };
  return store.notificationSettings;
}

export function getProfile(): Profile {
  return getStore().profile;
}

export function updateProfile(partial: Partial<Profile>): Profile {
  const store = getStore();
  store.profile = { ...store.profile, ...partial };
  return store.profile;
}
