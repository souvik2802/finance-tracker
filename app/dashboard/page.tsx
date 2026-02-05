"use client";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { auth, db } from "@/lib/firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import {
  collection, addDoc, serverTimestamp, onSnapshot, query, where, orderBy
} from "firebase/firestore";
import type { Transaction, TxType } from "@/types";
import { formatINR, firstDayOfMonth, lastDayOfMonth } from "@/lib/utils";
import { Plus, LogOut } from "lucide-react";
import { CategoryChart } from "@/components/CategoryChart";
import { MonthlyTrendChart } from "@/components/MonthlyTrendChart";

export default function Dashboard() {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [items, setItems] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  const [type, setType] = useState<TxType>("expense");
  const [amount, setAmount] = useState<number>(0);
  const [category, setCategory] = useState<string>("Food");
  const [date, setDate] = useState<string>(new Date().toISOString().slice(0,10));
  const [note, setNote] = useState<string>("");

  const [from, setFrom] = useState<string>(firstDayOfMonth());
  const [to, setTo] = useState<string>(lastDayOfMonth());
  const [catFilter, setCatFilter] = useState<string>("All");

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      if (!u) router.replace("/");
      else setUserId(u.uid);
    });
    return () => unsub();
  }, [router]);

  useEffect(() => {
    if (!userId) return;
    setLoading(true);
    const col = collection(db, "transactions");
    const q = query(col,
      where("uid", "==", userId),
      where("date", ">=", from),
      where("date", "<=", to),
      orderBy("date", "desc"),
      orderBy("createdAt", "desc")
    );
    const unsub = onSnapshot(q, (snap) => {
      const rows: Transaction[] = [];
      snap.forEach(doc => rows.push({ id: doc.id, ...(doc.data() as any) }));
      setItems(rows);
      setLoading(false);
    });
    return () => unsub();
  }, [userId, from, to]);

  const addTx = async () => {
    if (!userId || !amount || !category || !date) return;
    await addDoc(collection(db, "transactions"), {
      uid: userId,
      amount: Number(amount),
      type,
      category,
      date,
      note,
      createdAt: serverTimestamp()
    });
    setAmount(0);
    setNote("");
  };

  const signOutNow = async () => {
    await signOut(auth);
    router.replace("/");
  };

  const filtered = useMemo(() => {
    return items.filter(i => catFilter === "All" ? true : i.category === catFilter);
  }, [items, catFilter]);

  const totals = useMemo(() => {
    const income = filtered.filter(i => i.type === "income").reduce((a,b) => a + b.amount, 0);
    const expense = filtered.filter(i => i.type === "expense").reduce((a,b) => a + b.amount, 0);
    const balance = income - expense;
    return { income, expense, balance };
  }, [filtered]);

  const categories = ["Food","Transport","Rent","Shopping","Health","Bills","Entertainment","Salary","Freelance","Other"];

  return (
    <main className="min-h-screen py-6">
      <div className="container space-y-6">
        <header className="flex items-center justify-between">
          <h1 className="text-xl font-semibold">Dashboard</h1>
          <button onClick={signOutNow} className="btn-outline"><LogOut className="w-4 h-4"/>Sign out</button>
        </header>

        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="card">
            <p className="text-gray-500 text-sm">Income</p>
            <p className="text-2xl font-bold">{formatINR(totals.income)}</p>
          </div>
          <div className="card">
            <p className="text-gray-500 text-sm">Expenses</p>
            <p className="text-2xl font-bold">{formatINR(totals.expense)}</p>
          </div>
          <div className="card">
            <p className="text-gray-500 text-sm">Balance</p>
            <p className="text-2xl font-bold">{formatINR(totals.balance)}</p>
          </div>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="card lg:col-span-2">
            <h2 className="font-semibold mb-3">Add Transaction</h2>
            <div className="grid grid-cols-1 sm:grid-cols-6 gap-3">
              <select value={type} onChange={e=>setType(e.target.value as TxType)} className="select sm:col-span-1">
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
              <input type="number" placeholder="Amount" value={amount || ""} onChange={e=>setAmount(parseFloat(e.target.value))} className="input sm:col-span-1"/>
              <select value={category} onChange={e=>setCategory(e.target.value)} className="select sm:col-span-2">
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <input type="date" value={date} onChange={e=>setDate(e.target.value)} className="input sm:col-span-1"/>
              <button onClick={addTx} className="btn-primary sm:col-span-1"><Plus className="w-4 h-4"/>Add</button>
              <input type="text" placeholder="Note (optional)" value={note} onChange={e=>setNote(e.target.value)} className="input sm:col-span-6"/>
            </div>
          </div>

          <div className="card">
            <h2 className="font-semibold mb-3">Filters</h2>
            <div className="grid grid-cols-1 gap-3">
              <div>
                <label className="label">From</label>
                <input type="date" value={from} onChange={e=>setFrom(e.target.value)} className="input"/>
              </div>
              <div>
                <label className="label">To</label>
                <input type="date" value={to} onChange={e=>setTo(e.target.value)} className="input"/>
              </div>
              <div>
                <label className="label">Category</label>
                <select value={catFilter} onChange={e=>setCatFilter(e.target.value)} className="select">
                  <option>All</option>
                  {categories.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="card lg:col-span-2">
            <h2 className="font-semibold mb-3">Transactions</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-500">
                    <th className="py-2">Date</th>
                    <th className="py-2">Type</th>
                    <th className="py-2">Category</th>
                    <th className="py-2">Amount</th>
                    <th className="py-2">Note</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan={5} className="py-4 text-center text-gray-500">Loading...</td></tr>
                  ) : filtered.length === 0 ? (
                    <tr><td colSpan={5} className="py-4 text-center text-gray-500">No data</td></tr>
                  ) : filtered.map(tx => (
                    <tr key={tx.id} className="border-t">
                      <td className="py-2">{tx.date}</td>
                      <td className="py-2 capitalize">{tx.type}</td>
                      <td className="py-2">{tx.category}</td>
                      <td className="py-2">{formatINR(tx.amount)}</td>
                      <td className="py-2">{tx.note || ""}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card">
            <h2 className="font-semibold mb-3">By Category</h2>
            <CategoryChart items={filtered} />
          </div>
        </section>

        <section className="card">
          <h2 className="font-semibold mb-3">Monthly Trend</h2>
          <MonthlyTrendChart items={filtered} />
        </section>
      </div>
    </main>
  );
}
