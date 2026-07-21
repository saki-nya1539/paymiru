import {
  Purchase,
  Subscription,
  Budget,
  CategoryBreakdown,
  MonthlyTrendPoint,
  DashboardSummary,
  Category,
} from "@/types";

function monthKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

export function getCategoryBreakdown(purchases: Purchase[], targetMonth: string): CategoryBreakdown[] {
  const monthPurchases = purchases.filter((p) => monthKey(new Date(p.purchasedAt)) === targetMonth);
  const total = monthPurchases.reduce((sum, p) => sum + p.amount, 0);

  const byCategory = new Map<Category, number>();
  for (const p of monthPurchases) {
    byCategory.set(p.category, (byCategory.get(p.category) ?? 0) + p.amount);
  }

  return Array.from(byCategory.entries())
    .map(([category, amount]) => ({
      category,
      amount,
      ratio: total === 0 ? 0 : Math.round((amount / total) * 100),
    }))
    .sort((a, b) => b.amount - a.amount);
}

export function getMonthlyTrend(purchases: Purchase[], monthsBack = 8): MonthlyTrendPoint[] {
  const now = new Date();
  const points: MonthlyTrendPoint[] = [];

  for (let offset = monthsBack - 1; offset >= 0; offset--) {
    const d = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    const key = monthKey(d);
    const amount = purchases
      .filter((p) => monthKey(new Date(p.purchasedAt)) === key)
      .reduce((sum, p) => sum + p.amount, 0);

    points.push({
      month: key,
      label: `${d.getMonth() + 1}月`,
      amount,
    });
  }

  return points;
}

export function getDashboardSummary(
  purchases: Purchase[],
  subscriptions: Subscription[],
  budget: Budget
): DashboardSummary {
  const now = new Date();
  const currentMonth = monthKey(now);
  const previousMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const previousMonth = monthKey(previousMonthDate);

  const currentMonthTotal = purchases
    .filter((p) => monthKey(new Date(p.purchasedAt)) === currentMonth)
    .reduce((sum, p) => sum + p.amount, 0);

  const previousMonthTotal = purchases
    .filter((p) => monthKey(new Date(p.purchasedAt)) === previousMonth)
    .reduce((sum, p) => sum + p.amount, 0);

  const monthOverMonthChangePercent =
    previousMonthTotal === 0
      ? 0
      : Math.round(((currentMonthTotal - previousMonthTotal) / previousMonthTotal) * 100);

  const activeSubscriptionCount = subscriptions.filter((s) => s.status === "active").length;

  const budgetUsedRatio =
    budget.limitAmount === 0 ? 0 : Math.min(1, currentMonthTotal / budget.limitAmount);

  return {
    currentMonthTotal,
    previousMonthTotal,
    monthOverMonthChangePercent,
    activeSubscriptionCount,
    budgetLimit: budget.limitAmount,
    budgetUsedRatio,
    budgetRemaining: Math.max(0, budget.limitAmount - currentMonthTotal),
  };
}

export function getUpcomingRenewals(subscriptions: Subscription[], withinDays = 30): Subscription[] {
  const now = new Date();
  return subscriptions
    .filter((s) => {
      const days = Math.ceil((new Date(s.renewalDate).getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      return s.status === "active" && days >= 0 && days <= withinDays;
    })
    .sort((a, b) => new Date(a.renewalDate).getTime() - new Date(b.renewalDate).getTime());
}

export function daysUntil(dateStr: string): number {
  const now = new Date();
  const target = new Date(dateStr);
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}
