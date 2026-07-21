"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Purchase, Subscription } from "@/types";
import { AppShell } from "@/components/AppShell";
import { daysUntil } from "@/lib/aggregate";

interface ApiResponse {
  purchase: Purchase;
  subscription: Subscription | null;
}

export default function PurchaseDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [data, setData] = useState<ApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    fetch(`/api/purchases/${params.id}`)
      .then((res) => {
        if (res.status === 404) {
          setNotFound(true);
          return null;
        }
        return res.json();
      })
      .then((json) => json && setData(json))
      .finally(() => setLoading(false));
  }, [params.id]);

  return (
    <AppShell>
      <section className="mt-6 mb-10">
        <button
          onClick={() => router.back()}
          className="text-sm text-primary hover:underline mb-4"
        >
          ← 戻る
        </button>

        {loading && <p className="text-sm text-muted">読み込み中...</p>}

        {!loading && notFound && (
          <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
            <p className="text-muted mb-3">該当する購入履歴が見つかりませんでした。</p>
            <Link href="/purchases" className="text-primary text-sm hover:underline">
              購入履歴一覧に戻る
            </Link>
          </div>
        )}

        {!loading && data && (
          <div className="bg-white rounded-xl border border-gray-200 p-6 max-w-2xl">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-muted">{data.purchase.category}</p>
                <h1 className="text-xl font-bold text-ink mt-1">{data.purchase.appName}</h1>
                <p className="text-muted text-sm mt-0.5">{data.purchase.itemName}</p>
              </div>
              <p className="text-2xl font-bold text-ink">¥{data.purchase.amount.toLocaleString()}</p>
            </div>

            <dl className="grid grid-cols-2 gap-4 mt-6 text-sm">
              <div>
                <dt className="text-muted text-xs">購入日時</dt>
                <dd className="text-ink mt-0.5">
                  {new Date(data.purchase.purchasedAt).toLocaleString("ja-JP")}
                </dd>
              </div>
              <div>
                <dt className="text-muted text-xs">購入ID</dt>
                <dd className="text-ink mt-0.5 font-mono text-xs">{data.purchase.purchaseId}</dd>
              </div>
              <div>
                <dt className="text-muted text-xs">サブスクリプション</dt>
                <dd className="text-ink mt-0.5">{data.purchase.isSubscription ? "対象" : "対象外"}</dd>
              </div>
              {data.subscription && (
                <div>
                  <dt className="text-muted text-xs">次回更新日</dt>
                  <dd className="text-ink mt-0.5">
                    {new Date(data.subscription.renewalDate).toLocaleDateString("ja-JP")}
                    {" "}
                    <span className="text-muted">
                      （{Math.max(0, daysUntil(data.subscription.renewalDate))}日後）
                    </span>
                  </dd>
                </div>
              )}
            </dl>

            {data.subscription && data.subscription.status === "active" && (
              <div className="mt-6 bg-primary/5 border border-primary/20 rounded-lg px-4 py-3 text-sm text-ink">
                このサービスは自動更新中のサブスクリプションです。更新日の前に利用状況を見直すと、
                無駄な支出を防げます。
              </div>
            )}
          </div>
        )}
      </section>
    </AppShell>
  );
}
