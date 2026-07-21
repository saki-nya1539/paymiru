"use client";

import { useState } from "react";

interface Props {
  currentLimit: number;
  usedRatio: number;
  remaining: number;
  onSaved?: (newLimit: number) => void;
  compact?: boolean;
}

export function BudgetEditor({ currentLimit, usedRatio, remaining, onSaved, compact }: Props) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(String(currentLimit));
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSave() {
    const amount = Number(value);
    if (!Number.isFinite(amount) || amount < 0) {
      setError("0以上の数値を入力してください。");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/budget", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ limitAmount: amount }),
      });
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        setError(json.error ?? "保存に失敗しました。");
        return;
      }
      const json = await res.json();
      onSaved?.(json.limitAmount);
      setEditing(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } finally {
      setSaving(false);
    }
  }

  if (editing) {
    return (
      <div className={compact ? "" : "bg-white rounded-xl border border-gray-200 p-5 flex-1 min-w-[220px]"}>
        {!compact && <p className="text-sm text-muted mb-2">今月の予算上限</p>}
        <div className="flex items-center gap-2">
          <span className="text-muted">¥</span>
          <input
            type="number"
            min={0}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="w-28 border border-gray-300 rounded-lg px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            autoFocus
          />
          <button
            onClick={handleSave}
            disabled={saving}
            className="text-xs px-3 py-1.5 rounded-lg bg-primary text-white font-semibold disabled:opacity-50"
          >
            {saving ? "保存中..." : "保存"}
          </button>
          <button
            onClick={() => {
              setEditing(false);
              setValue(String(currentLimit));
              setError(null);
            }}
            className="text-xs px-3 py-1.5 rounded-lg border border-gray-300 text-muted"
          >
            キャンセル
          </button>
        </div>
        {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 flex-1 min-w-[220px]">
      <div className="flex items-start justify-between">
        <p className="text-sm text-muted">今月の予算消化率</p>
        <button
          onClick={() => setEditing(true)}
          className="text-xs text-primary hover:underline"
        >
          編集
        </button>
      </div>
      <p className="text-3xl font-bold text-ink mt-2">{Math.round(usedRatio * 100)}%</p>
      <div className="w-full h-1.5 bg-gray-100 rounded-full mt-2 overflow-hidden">
        <div
          className={`h-full rounded-full ${usedRatio >= 1 ? "bg-red-500" : usedRatio >= 0.8 ? "bg-amber-500" : "bg-primary"}`}
          style={{ width: `${Math.min(100, Math.round(usedRatio * 100))}%` }}
        />
      </div>
      <p className="text-xs text-muted mt-2">
        上限 ¥{currentLimit.toLocaleString()}／残り ¥{remaining.toLocaleString()}
      </p>
      {saved && <p className="text-xs text-emerald-500 mt-1">保存しました</p>}
    </div>
  );
}
