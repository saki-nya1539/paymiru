"use client";

import { useEffect, useMemo, useState } from "react";
import { Purchase, ALL_CATEGORIES } from "@/types";
import { AppShell } from "@/components/AppShell";
import { PurchaseList } from "@/components/PurchaseList";

interface ApiResponse {
  purchases: Purchase[];
  source: "apppay" | "mock";
}

function toCsv(purchases: Purchase[]): string {
  const header = ["日付", "アプリ名", "商品名", "カテゴリ", "金額", "サブスク"];
  const rows = purchases.map((p) => [
    p.purchasedAt.slice(0, 10),
    p.appName,
    p.itemName,
    p.category,
    String(p.amount),
    p.isSubscription ? "はい" : "いいえ",
  ]);
  return [header, ...rows]
    .map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(","))
    .join("\n");
}

export default function PurchasesPage() {
  const [data, setData] = useState<ApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState<string>("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [q, setQ] = useState("");

  useEffect(() => {
    fetch("/api/purchases")
      .then((res) => res.json())
      .then((json: ApiResponse) => setData(json))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    if (!data) return [];
    return data.purchases
      .filter((p) => (category === "all" ? true : p.category === category))
      .filter((p) => (from ? p.purchasedAt.slice(0, 10) >= from : true))
      .filter((p) => (to ? p.purchasedAt.slice(0, 10) <= to : true))
      .filter((p) => {
        if (!q.trim()) return true;
        const kw = q.trim().toLowerCase();
        return p.appName.toLowerCase().includes(kw) || p.itemName.toLowerCase().includes(kw);
      })
      .sort((a, b) => new Date(b.purchasedAt).getTime() - new Date(a.purchasedAt).getTime());
  }, [data, category, from, to, q]);

  const totalAmount = filtered.reduce((sum, p) => sum + p.amount, 0);

  function handleExportCsv() {
    const csv = toCsv(filtered);
    const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `paymiru_purchases_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleReset() {
    setCategory("all");
    setFrom("");
    setTo("");
    setQ("");
  }

  return (
    <AppShell dataSourceBadge={data ? { source: data.source } : undefined}>
      <section className="mt-6">
        <h1 className="text-xl font-bold text-ink mb-4">購入履歴</h1>

        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
            <div>
              <label className="text-xs text-muted block mb-1">カテゴリ</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="all">すべて</option>
                {ALL_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs text-muted block mb-1">開始日</label>
              <input
                type="date"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="text-xs text-muted block mb-1">終了日</label>
              <input
                type="date"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div className="lg:col-span-1">
              <label className="text-xs text-muted block mb-1">検索（アプリ名・商品名）</label>
              <input
                type="text"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="例：Music"
                className="w-full border border-gray-300 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleReset}
                className="text-xs px-3 py-1.5 rounded-lg border border-gray-300 text-muted"
              >
                条件をリセット
              </button>
              <button
                onClick={handleExportCsv}
                disabled={filtered.length === 0}
                className="text-xs px-3 py-1.5 rounded-lg bg-primary text-white font-semibold disabled:opacity-50"
              >
                CSVエクスポート
              </button>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between mt-5 mb-2">
          <p className="text-sm text-muted">
            {loading ? "読み込み中..." : `${filtered.length}件 / 合計 ¥${totalAmount.toLocaleString()}`}
          </p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5 mb-10">
          {loading ? (
            <p className="text-sm text-muted">読み込み中...</p>
          ) : (
            <PurchaseList purchases={filtered} limit={0} />
          )}
        </div>
      </section>
    </AppShell>
  );
}
