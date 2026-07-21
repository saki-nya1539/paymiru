"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Purchase, Subscription, Budget } from "@/types";
import {
  getCategoryBreakdown,
  getMonthlyTrend,
  getDashboardSummary,
  getUpcomingRenewals,
} from "@/lib/aggregate";
import { SummaryCard } from "@/components/SummaryCard";
import { BudgetEditor } from "@/components/BudgetEditor";
import { CategoryPieChart } from "@/components/CategoryPieChart";
import { MonthlyTrendChart } from "@/components/MonthlyTrendChart";
import { SubscriptionList } from "@/components/SubscriptionList";
import { PurchaseList } from "@/components/PurchaseList";
import { AppShell } from "@/components/AppShell";

interface ApiResponse {
  purchases: Purchase[];
  subscriptions: Subscription[];
  budget: Budget;
  source: "apppay" | "mock";
}

export default function DashboardPage() {
  const [data, setData] = useState<ApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [budgetLimit, setBudgetLimit] = useState<number>(0);

  useEffect(() => {
    fetch("/api/purchases")
      .then((res) => {
        if (!res.ok) throw new Error("購入履歴の取得に失敗しました");
        return res.json();
      })
      .then((json: ApiResponse) => {
        setData(json);
        setBudgetLimit(json.budget.limitAmount);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center text-muted">
        読み込み中...
      </main>
    );
  }

  if (error || !data) {
    return (
      <main className="min-h-screen flex items-center justify-center text-red-500">
        {error ?? "データの取得に失敗しました"}
      </main>
    );
  }

  const currentMonth = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, "0")}`;
  const categoryBreakdown = getCategoryBreakdown(data.purchases, currentMonth);
  const monthlyTrend = getMonthlyTrend(data.purchases);
  const summary = getDashboardSummary(data.purchases, data.subscriptions, {
    ...data.budget,
    limitAmount: budgetLimit,
  });
  const upcomingRenewals = getUpcomingRenewals(data.subscriptions);

  return (
    <AppShell dataSourceBadge={{ source: data.source }}>
      {summary.budgetUsedRatio >= 1 && (
        <div className="mt-6 bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-4 py-3">
          今月の支出が予算上限（¥{budgetLimit.toLocaleString()}）を超えています。予算を見直すか、支出内容をご確認ください。
        </div>
      )}

      {/* Summary cards */}
      <section className="flex flex-wrap gap-5 mt-6">
        <SummaryCard
          label="今月の支出合計"
          value={`¥${summary.currentMonthTotal.toLocaleString()}`}
          sub={`先月比 ${summary.monthOverMonthChangePercent >= 0 ? "+" : ""}${summary.monthOverMonthChangePercent}%`}
          subColor={summary.monthOverMonthChangePercent > 0 ? "negative" : "positive"}
        />
        <SummaryCard
          label="連携中のサブスク"
          value={`${summary.activeSubscriptionCount}件`}
          sub={
            upcomingRenewals[0]
              ? `次回更新：${Math.max(0, Math.ceil((new Date(upcomingRenewals[0].renewalDate).getTime() - Date.now()) / 86400000))}日後`
              : "直近の更新予定なし"
          }
        />
        <BudgetEditor
          currentLimit={budgetLimit}
          usedRatio={summary.budgetUsedRatio}
          remaining={summary.budgetRemaining}
          onSaved={(newLimit) => setBudgetLimit(newLimit)}
        />
      </section>

      {/* Charts */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5 mt-5">
        <div className="bg-white rounded-xl border border-gray-200 p-5 lg:col-span-1">
          <h2 className="font-bold text-ink mb-3">カテゴリ別支出（今月）</h2>
          <CategoryPieChart data={categoryBreakdown} />
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5 lg:col-span-2">
          <h2 className="font-bold text-ink mb-3">月別支出の推移</h2>
          <MonthlyTrendChart data={monthlyTrend} />
        </div>
      </section>

      {/* Lists */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5 mt-5 mb-10">
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="font-bold text-ink mb-3">サブスク更新リマインド</h2>
          <SubscriptionList subscriptions={upcomingRenewals} />
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-ink">最近の購入履歴</h2>
            <Link href="/purchases" className="text-xs text-primary hover:underline">
              すべて見る
            </Link>
          </div>
          <PurchaseList purchases={data.purchases} />
        </div>
      </section>
    </AppShell>
  );
}
