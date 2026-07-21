import Link from "next/link";
import { Purchase } from "@/types";

function formatDate(iso: string): string {
  const d = new Date(iso);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

export function PurchaseList({ purchases, limit = 6 }: { purchases: Purchase[]; limit?: number }) {
  const recent = limit ? purchases.slice(0, limit) : purchases;

  if (recent.length === 0) {
    return <p className="text-sm text-muted">購入履歴がありません。</p>;
  }

  return (
    <ul className="space-y-1">
      {recent.map((p) => (
        <li key={p.purchaseId}>
          <Link
            href={`/purchases/${p.purchaseId}`}
            className="flex justify-between items-center text-sm py-2 px-2 -mx-2 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <div>
              <p className="font-medium text-ink">
                {p.appName} <span className="text-muted font-normal">{p.itemName}</span>
              </p>
              <p className="text-muted text-xs">{p.category}</p>
            </div>
            <div className="text-right">
              <p className="font-semibold text-ink">¥{p.amount.toLocaleString()}</p>
              <p className="text-muted text-xs">{formatDate(p.purchasedAt)}</p>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
