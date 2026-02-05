export type TxType = "income" | "expense";

export interface Transaction {
  id?: string;
  uid: string;
  amount: number;
  type: TxType;
  category: string;
  date: string; // ISO string (yyyy-mm-dd) for simplicity
  note?: string;
  createdAt?: number;
}
