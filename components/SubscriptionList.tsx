import { Subscription } from "@/types";
import { daysUntil } from "@/lib/aggregate";

export function SubscriptionList({ subscriptions }: { subscriptions: Subscription[] }) {
  if (subscriptions.length === 0) {
    return <p className="text-sm text-muted">直近30日以内に更新予定のサブスクはありません。</p>;
  }

  return (
    <ul className="space-y-3">
      {subscriptions.map((s) => {
        const days = daysUntil(s.renewalDate);
        return (
          <li key={s.subscriptionId} className="flex justify-between items-center text-sm">
            <div>
              <p className="font-medium text-ink">{s.serviceName}</p>
              <p className="text-muted text-xs">残り{days}日で更新</p>
            </div>
            <span className="font-semibold text-ink">¥{s.amount.toLocaleString()}</span>
          </li>
        );
      })}
    </ul>
  );
}
