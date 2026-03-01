import React, { useEffect, useState } from 'react';
import { useWalletStore } from '../store/walletStore';
import { getTransactionHistory } from '../services/algorandService';
import { ArrowDownLeft, ArrowUpRight, Clock, ExternalLink } from 'lucide-react';

export default function History() {
    const { address } = useWalletStore();
    const [transactions, setTransactions] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchHistory = async () => {
            if (!address) return;
            setLoading(true);
            const txs = await getTransactionHistory(address);
            setTransactions(txs || []);
            setLoading(false);
        };
        fetchHistory();
    }, [address]);

    return (
        <div className="max-w-3xl mx-auto px-2 lg:px-0">
            <h1 className="text-2xl font-bold text-slate-800 mb-6">Recent Transactions</h1>

            <div className="bg-white rounded-3xl shadow-lg border border-slate-100 overflow-hidden">
                {loading ? (
                    <div className="p-12 text-center text-slate-500 flex flex-col items-center">
                        <Clock className="animate-spin mb-4 text-blue-500" size={32} />
                        <p className="font-medium animate-pulse">Loading network history...</p>
                    </div>
                ) : transactions.length === 0 ? (
                    <div className="p-16 text-center text-slate-500">
                        <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                            <Clock size={32} className="text-slate-400" />
                        </div>
                        <p className="font-bold text-xl text-slate-700 mb-2">No transactions yet</p>
                        <p className="text-sm font-medium">Your activity will appear here once you send or receive ALGO.</p>
                    </div>
                ) : (
                    <div className="divide-y divide-slate-100">
                        {transactions.map((tx) => {
                            const isSender = tx.sender === address;
                            const payment = tx['payment-transaction'];
                            const amount = payment ? payment.amount / 1000000 : 0;
                            const date = new Date(tx['round-time'] * 1000).toLocaleString();

                            if (!payment) return null;

                            return (
                                <div key={tx.id} className="p-6 flex items-center justify-between hover:bg-slate-50 transition-colors">
                                    <div className="flex items-center space-x-4">
                                        <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 shadow-sm ${isSender ? 'bg-orange-50 text-orange-600' : 'bg-green-50 text-green-600'}`}>
                                            {isSender ? <ArrowUpRight size={20} /> : <ArrowDownLeft size={20} />}
                                        </div>
                                        <div>
                                            <p className="font-bold text-slate-800">{isSender ? 'Sent' : 'Received'}</p>
                                            <p className="text-xs font-mono text-slate-500 w-32 sm:w-64 truncate mt-1">
                                                {isSender ? `To: ${payment.receiver}` : `From: ${tx.sender}`}
                                            </p>
                                            <p className="text-xs text-slate-400 mt-1 font-medium">{date}</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className={`font-bold text-lg ${isSender ? 'text-slate-800' : 'text-green-600'}`}>
                                            {isSender ? '-' : '+'}{amount.toFixed(6)}
                                            <span className="text-xs ml-1 opacity-70">ALGO</span>
                                        </p>
                                        <a
                                            href={`https://testnet.explorer.perawallet.app/tx/${tx.id}`}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="text-xs text-blue-600 hover:text-blue-800 flex items-center justify-end mt-2 font-semibold transition-colors bg-blue-50 hover:bg-blue-100 py-1 px-2 rounded-md w-max ml-auto"
                                        >
                                            Explorer <ExternalLink size={12} className="ml-1" />
                                        </a>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
