export type Category =
  | "ゲーム課金"
  | "サブスクリプション"
  | "電子書籍"
  | "音楽・動画配信"
  | "学習・自己投資"
  | "その他";

export interface Purchase {
  purchaseId: string;
  appName: string;
  itemName: string;
  category: Category;
  amount: number;
  purchasedAt: string; // ISO date
  isSubscription: boolean;
}

export interface Subscription {
  subscriptionId: string;
  purchaseId: string;
  serviceName: string;
  renewalDate: string; // ISO date
  amount: number;
  status: "active" | "canceled";
}

export interface Budget {
  month: string; // "2026-07"
  limitAmount: number;
}

export interface CategoryBreakdown {
  category: Category;
  amount: number;
  ratio: number;
}

export interface MonthlyTrendPoint {
  month: string; // "2026-01"
  label: string; // "1月"
  amount: number;
}

export interface DashboardSummary {
  currentMonthTotal: number;
  previousMonthTotal: number;
  monthOverMonthChangePercent: number;
  activeSubscriptionCount: number;
  budgetLimit: number;
  budgetUsedRatio: number;
  budgetRemaining: number;
}

export interface NotificationSettings {
  renewalReminder: boolean;
  budgetAlert: boolean;
}

export interface Profile {
  name: string;
  email: string;
}

export interface PurchaseFilter {
  category: Category | "all";
  from: string; // ISO date, inclusive
  to: string; // ISO date, inclusive
  q: string; // free text search on appName / itemName
}

export const ALL_CATEGORIES: Category[] = [
  "ゲーム課金",
  "サブスクリプション",
  "電子書籍",
  "音楽・動画配信",
  "学習・自己投資",
  "その他",
];
