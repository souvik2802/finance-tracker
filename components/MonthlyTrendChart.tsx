"use client";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS, LineElement, PointElement, LinearScale, CategoryScale, Tooltip, Legend
} from "chart.js";
import type { Transaction } from "@/types";
ChartJS.register(LineElement, PointElement, LinearScale, CategoryScale, Tooltip, Legend);

export function MonthlyTrendChart({ items }: { items: Transaction[] }) {
  // Sum by date (expenses as negative, income as positive)
  const byDate: Record<string, number> = {};
  items.forEach(i => {
    const sign = i.type === "income" ? 1 : -1;
    byDate[i.date] = (byDate[i.date] || 0) + sign * i.amount;
  });
  const labels = Object.keys(byDate).sort();
  const data = {
    labels,
    datasets: [{
      label: "Net (Income - Expense)",
      data: labels.map(l => byDate[l])
    }]
  };
  return <Line data={data} />;
}
