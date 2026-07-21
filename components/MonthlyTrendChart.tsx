"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { MonthlyTrendPoint } from "@/types";

export function MonthlyTrendChart({ data }: { data: MonthlyTrendPoint[] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
        <CartesianGrid stroke="#E3E6EE" vertical={false} />
        <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#8A93A6" }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 12, fill: "#8A93A6" }} axisLine={false} tickLine={false} width={50} />
        <Tooltip formatter={(value: number) => `¥${value.toLocaleString()}`} />
        <Line type="monotone" dataKey="amount" stroke="#4F8DFD" strokeWidth={3} dot={{ r: 4 }} />
      </LineChart>
    </ResponsiveContainer>
  );
}
