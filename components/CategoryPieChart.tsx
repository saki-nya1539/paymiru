"use client";

import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { CategoryBreakdown } from "@/types";

const COLORS = ["#4F8DFD", "#7BB4FF", "#C7DBFF", "#A5E1C5", "#FFD59E", "#E9ECF3"];

export function CategoryPieChart({ data }: { data: CategoryBreakdown[] }) {
  if (data.length === 0) {
    return <p className="text-sm text-muted">今月の購入データはまだありません。</p>;
  }

  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie
          data={data}
          dataKey="amount"
          nameKey="category"
          innerRadius={55}
          outerRadius={90}
          paddingAngle={2}
        >
          {data.map((entry, index) => (
            <Cell key={entry.category} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip formatter={(value: number) => `¥${value.toLocaleString()}`} />
        <Legend
          layout="vertical"
          align="right"
          verticalAlign="middle"
          formatter={(value, entry: any) => {
            const item = data.find((d) => d.category === value);
            return `${value} ${item?.ratio ?? 0}%`;
          }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
