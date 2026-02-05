"use client";
import { Pie } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import type { Transaction } from "@/types";
ChartJS.register(ArcElement, Tooltip, Legend);

export function CategoryChart({ items }: { items: Transaction[] }) {
  const totals: Record<string, number> = {};
  items.filter(i=>i.type==="expense").forEach(i => {
    totals[i.category] = (totals[i.category] || 0) + i.amount;
  });
  const labels = Object.keys(totals);
  const data = {
    labels,
    datasets: [{
      label: "Expenses",
      data: labels.map(l => totals[l])
    }]
  };
  return <Pie data={data} />;
}
