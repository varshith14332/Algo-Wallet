import { useEffect, useState } from 'react';
import { useWalletStore } from '../store/walletStore';
import { getBalance } from '../services/algorandService';
import { Copy, RefreshCw, Send, ArrowDownRight, Activity, X, QrCode } from 'lucide-react';
import { Link } from 'react-router-dom';
import QRCode from 'react-qr-code';

export default function Dashboard() {
    const { address, balance, setBalance } = useWalletStore();
    const [loading, setLoading] = useState(false);
    const [copied, setCopied] = useState(false);
    const [showReceive, setShowReceive] = useState(false);

    const fetchBalance = async () => {
        if (!address) return;
        setLoading(true);
        const bal = await getBalance(address);
        setBalance(bal);
        setLoading(false);
    };

    useEffect(() => {
        fetchBalance();
    }, [address]);

    const copyAddress = () => {
        if (address) {
            navigator.clipboard.writeText(address);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    const displayAlgo = (balance / 1000000).toFixed(6);

    return (
        <div className="max-w-3xl mx-auto space-y-6">
            <h1 className="text-2xl font-bold text-slate-800 px-2 lg:px-0">Dashboard</h1>

            {/* Balance Card */}
            <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-3xl p-8 text-white shadow-xl relative overflow-hidden">
                {/* Glow effect */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
                <div className="absolute bottom-0 left-0 w-48 h-48 bg-white opacity-5 rounded-full blur-2xl translate-y-1/3 -translate-x-1/4"></div>

                <div className="relative z-10 flex flex-col justify-between h-full">
                    <div>
                        <p className="text-blue-100 font-medium mb-1 flex items-center">
                            Total Balance (Testnet)
                            <button onClick={fetchBalance} className={`ml-2 hover:text-white transition-colors ${loading ? 'animate-spin' : ''}`}>
                                <RefreshCw size={14} />
                            </button>
                        </p>
                        <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
                            {displayAlgo} <span className="text-2xl font-semibold opacity-80">ALGO</span>
                        </h2>
                    </div>

                    <div className="mt-8 flex items-center justify-between">
                        <div
                            onClick={copyAddress}
                            className="flex items-center space-x-2 bg-white/10 hover:bg-white/20 px-4 py-2 rounded-xl cursor-pointer backdrop-blur-sm transition-all border border-white/10"
                        >
                            <span className="font-mono text-sm tracking-wider">
                                {address?.slice(0, 10)}...{address?.slice(-10)}
                            </span>
                            <Copy size={16} className={copied ? 'text-green-300' : 'text-blue-200'} />
                            {copied && <span className="text-xs text-green-300 font-medium ml-1">Copied!</span>}
                        </div>
                    </div>
                </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-2 gap-4">
                <Link to="/send" className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:border-blue-200 hover:shadow-md transition-all flex flex-col items-center justify-center text-center group cursor-pointer">
                    <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mb-3 group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white transition-all">
                        <Send size={24} />
                    </div>
                    <h3 className="font-semibold text-slate-800">Send ALGO</h3>
                    <p className="text-xs text-slate-500 mt-1">Transfer assets</p>
                </Link>
                <div
                    onClick={() => setShowReceive(true)}
                    className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:border-green-200 hover:shadow-md transition-all flex flex-col items-center justify-center text-center group cursor-pointer"
                >
                    <div className="w-12 h-12 bg-green-50 text-green-600 rounded-full flex items-center justify-center mb-3 group-hover:scale-110 group-hover:bg-green-600 group-hover:text-white transition-all">
                        <ArrowDownRight size={24} />
                    </div>
                    <h3 className="font-semibold text-slate-800">Receive</h3>
                    <p className="text-xs text-slate-500 mt-1">Share your address</p>
                </div>
            </div>

            <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6 flex items-center justify-between">
                <div className="flex items-center">
                    <div className="w-10 h-10 bg-slate-100 text-slate-500 rounded-full flex items-center justify-center mr-4">
                        <Activity size={20} />
                    </div>
                    <div>
                        <h3 className="font-medium text-slate-800">Network Activity</h3>
                        <p className="text-sm text-slate-500">Connected to Algonode Testnet</p>
                    </div>
                </div>
                <div className="flex items-center space-x-2">
                    <div className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-sm font-medium text-green-600 hidden sm:inline">Online</span>
                </div>
            </div>

            {/* Receive Modal */}
            {showReceive && address && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex justify-center items-center z-50 p-4">
                    <div className="bg-white max-w-md w-full rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                            <h3 className="font-bold text-lg text-slate-800 flex items-center">
                                <QrCode className="mr-2 text-green-600" size={20} />
                                Receive ALGO
                            </h3>
                            <button onClick={() => setShowReceive(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                                <X size={20} />
                            </button>
                        </div>

                        <div className="p-8 flex flex-col items-center">
                            <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 mb-6 w-full flex justify-center aspect-square max-w-[240px]">
                                <QRCode
                                    value={address}
                                    size={200}
                                    style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                                    viewBox={`0 0 256 256`}
                                />
                            </div>

                            <p className="text-slate-500 text-sm mb-3 font-medium text-center">Scan QR code or copy address below to receive ALGO on Testnet</p>

                            <div
                                onClick={copyAddress}
                                className="w-full bg-slate-50 hover:bg-slate-100 border border-slate-200 p-4 rounded-xl flex items-center justify-between cursor-pointer transition-colors group"
                            >
                                <span className="font-mono text-sm text-slate-700 truncate mr-3">
                                    {address}
                                </span>
                                <Copy size={18} className={`${copied ? 'text-green-500' : 'text-slate-400 group-hover:text-blue-500'} shrink-0 transition-colors`} />
                            </div>
                            {copied && <p className="text-green-500 text-xs mt-2 font-medium">Address copied to clipboard!</p>}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
