"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { auth, googleProvider } from "@/lib/firebase";
import { onAuthStateChanged, signInWithPopup } from "firebase/auth";
import { WalletMinimal } from "lucide-react";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) router.replace("/dashboard");
    });
    return () => unsub();
  }, [router]);

  const signIn = async () => {
    await signInWithPopup(auth, googleProvider);
    router.replace("/dashboard");
  };

  return (
    <main className="h-full grid place-items-center">
      <div className="container">
        <div className="card max-w-xl mx-auto text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <WalletMinimal className="w-7 h-7" />
            <h1 className="text-2xl font-bold">Personal Finance Tracker</h1>
          </div>
          <p className="text-gray-600 mb-6">
            Track your income and expenses, categorize spending, and see monthly summaries.
          </p>
          <button onClick={signIn} className="btn-primary w-full">Continue with Google</button>
          <p className="text-xs text-gray-500 mt-4">You can add Email/Password auth later if you prefer.</p>
        </div>
      </div>
    </main>
  );
}
