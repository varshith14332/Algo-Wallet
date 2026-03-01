import React, { useState } from 'react';
import { useWalletStore } from '../store/walletStore';
import { decryptData } from '../utils/encryption';
import { getMnemonicFromBase64 } from '../utils/mnemonic';
import { Key, Trash2, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Settings() {
    const { encryptedPrivateKey, clearWallet } = useWalletStore();
    const navigate = useNavigate();

    const [password, setPassword] = useState('');
    const [mnemonic, setMnemonic] = useState<string | null>(null);
    const [error, setError] = useState('');

    const [confirmClear, setConfirmClear] = useState(false);

    const handleReveal = () => {
        if (!password) return;
        try {
            if (!encryptedPrivateKey) throw new Error('No key found');
            const pkBase64 = decryptData(encryptedPrivateKey, password);
            if (!pkBase64) throw new Error('Incorrect password');
            const revealed = getMnemonicFromBase64(pkBase64);
            setMnemonic(revealed);
            setError('');
            setPassword('');
        } catch (err) {
            setError('Incorrect password');
            setMnemonic(null);
        }
    };

    const handleClear = () => {
        clearWallet();
        navigate('/');
    };

    return (
        <div className="max-w-xl mx-auto px-2 lg:px-0">
            <h1 className="text-2xl font-bold text-slate-800 mb-6">Wallet Settings</h1>

            <div className="space-y-6">
                {/* Reveal Mnemonic */}
                <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-lg border border-slate-100">
                    <div className="flex items-center mb-6 border-b border-slate-100 pb-4">
                        <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mr-4">
                            <Key size={24} />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-slate-800">Export Recovery Phrase</h2>
                            <p className="text-sm text-slate-500 font-medium">Reveal your 25-word mnemonic phrase.</p>
                        </div>
                    </div>

                    {!mnemonic ? (
                        <div>
                            <p className="text-sm text-slate-600 mb-3 font-medium">Enter your current wallet password to reveal.</p>
                            <div className="flex gap-3">
                                <input
                                    type="password"
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                    placeholder="Wallet Password"
                                    className="flex-1 p-4 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium transition-all"
                                />
                                <button
                                    onClick={handleReveal}
                                    disabled={!password}
                                    className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white px-6 rounded-xl font-semibold transition-all shadow-md shadow-blue-200"
                                >
                                    Reveal
                                </button>
                            </div>
                            {error && <p className="text-red-500 text-sm mt-3 font-medium">{error}</p>}
                        </div>
                    ) : (
                        <div className="animate-in fade-in slide-in-from-top-4">
                            <div className="bg-orange-50 border border-orange-200 p-5 rounded-2xl mb-4">
                                <h3 className="text-orange-800 font-bold mb-2 flex items-center">
                                    <ShieldAlert size={18} className="mr-2" /> keep it secret, keep it safe
                                </h3>
                                <div className="grid grid-cols-3 gap-2 bg-white p-4 rounded-xl shadow-inner border border-orange-100">
                                    {mnemonic.split(' ').map((word, i) => (
                                        <div key={i} className="flex">
                                            <span className="text-slate-300 w-6 text-xs font-mono">{i + 1}.</span>
                                            <span className="font-semibold text-slate-700 text-sm">{word}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <button
                                onClick={() => setMnemonic(null)}
                                className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 py-3 rounded-xl font-semibold transition-colors"
                            >
                                Hide Recovery Phrase
                            </button>
                        </div>
                    )}
                </div>

                {/* Clear Wallet */}
                <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-lg border border-red-100 border-2">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between">
                        <div className="flex items-center mb-4 sm:mb-0">
                            <div className="w-12 h-12 bg-red-50 text-red-600 rounded-full flex items-center justify-center mr-4 shrink-0">
                                <Trash2 size={24} />
                            </div>
                            <div>
                                <h2 className="text-lg font-bold text-slate-800">Clear Wallet</h2>
                                <p className="text-sm text-slate-500 font-medium">Remove data from this device.</p>
                            </div>
                        </div>

                        {!confirmClear ? (
                            <button
                                onClick={() => setConfirmClear(true)}
                                className="bg-red-50 hover:bg-red-100 text-red-600 px-6 py-3 rounded-xl font-bold transition-all whitespace-nowrap"
                            >
                                Clear Wallet
                            </button>
                        ) : (
                            <div className="flex space-x-2 w-full sm:w-auto mt-4 sm:mt-0 animate-in slide-in-from-right-4">
                                <button
                                    onClick={() => setConfirmClear(false)}
                                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-3 rounded-xl font-semibold flex-1 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleClear}
                                    className="bg-red-600 hover:bg-red-700 text-white px-4 py-3 rounded-xl font-bold flex-1 transition-all shadow-md shadow-red-200"
                                >
                                    Yes, Remove
                                </button>
                            </div>
                        )}
                    </div>
                    {confirmClear && (
                        <p className="text-red-500 text-sm mt-4 font-medium flex items-center bg-red-50 p-3 rounded-xl">
                            <ShieldAlert size={16} className="mr-2" /> Make sure you have backed up your recovery phrase first!
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}
