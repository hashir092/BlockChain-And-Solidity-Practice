import WalletCard from "../components/WalletCard";
import TransactionForm from "../components/TransactionForm";
import TxHistory from "../components/TxHistory";

export default function SendPage({ w, tx }) {
  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <div className="lg:col-span-2"><WalletCard w={w} /></div>
      <div className="lg:col-span-3"><TransactionForm tx={tx} wallet={w.wallet} network={w.network} /></div>
      <div className="lg:col-span-5"><TxHistory items={tx.history} /></div>
    </div>
  );
}
