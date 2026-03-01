import { useState } from 'react';
import { useWalletStore } from '../store/walletStore';
import { sendTransaction } from '../services/algorandService';
import { decryptData } from '../utils/encryption';
import { base64ToBytes } from '../utils/mnemonic';
import algosdk from 'algosdk';
import { Send as SendIcon, AlertCircle, X, CheckCircle2 } from 'lucide-react';

export default function Send() {
    const { address, encryptedPrivateKey, balance, setBalance } = useWalletStore();
    const [receiver, setReceiver] = useState('');
    const [amount, setAmount] = useState('');
    const [password, setPassword] = useState('');

    const [showModal, setShowModal] = useState(false);
    const [status, setStatus] = useState<'idle' | 'signing' | 'sending' | 'success' | 'error'>('idle');
    const [txId, setTxId] = useState('');
    const [errorMsg, setErrorMsg] = useState('');

    const displayAlgoBalance = balance / 1000000;

    const handlePreview = () => {
        if (!receiver) return alert('Enter receiver address');
        if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) return alert('Enter valid amount');
        // Basic Algo address length check
        if (!algosdk.isValidAddress(receiver)) {
            return alert('Invalid Algorand address');
        }

        const amountAlgo = Number(amount);
        if (amountAlgo + 0.001 > displayAlgoBalance) return alert('Insufficient balance (including 0.001 fee)');

        setShowModal(true);
        setStatus('idle');
        setPassword('');
        setErrorMsg('');
    };

    const handleConfirm = async () => {
        if (!password) return;
        if (!address || !encryptedPrivateKey) return;

        setStatus('signing');
        try {
            // 1. Decrypt Private Key
            let privateKeyBase64;
            try {
                privateKeyBase64 = decryptData(encryptedPrivateKey, password);
                if (!privateKeyBase64) throw new Error('Decryption empty');
            } catch (e) {
                throw new Error('Incorrect password');
            }

            const secretKey = base64ToBytes(privateKeyBase64);

            setStatus('sending');
            const amountMicroAlgos = Math.floor(Number(amount) * 1000000);

            const id = await sendTransaction(
                address,
                receiver,
                amountMicroAlgos,
                async (txn) => {
                    return txn.signTxn(secretKey);
                }
            );

            setTxId(id);
            setStatus('success');
            setAmount('');
            setReceiver('');
            // Optimistically update balance (refresh happens on dashboard anyway)
            setBalance(balance - amountMicroAlgos - 1000); // 1000 microAlgo basic fee approx

        } catch (err: any) {
            console.error(err);
            setStatus('error');
            setErrorMsg(err.message || 'Transaction failed');
        }
    };

    return (
        <div className="max-w-xl mx-auto">
            <h1 className="text-2xl font-bold text-slate-800 mb-6">Send ALGO</h1>

            <div className="bg-white p-8 rounded-3xl shadow-lg border border-slate-100">
                <label className="block text-sm font-medium text-slate-700 mb-2">Receiver Address</label>
                <input
                    type="text"
                    value={receiver}
                    onChange={e => setReceiver(e.target.value)}
                    placeholder="Enter 58-character Algorand address"
                    className="w-full p-4 bg-slate-50 border border-slate-300 rounded-xl mb-6 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
                />

                <div className="flex justify-between items-end mb-2">
                    <label className="block text-sm font-medium text-slate-700">Amount (ALGO)</label>
                    <span className="text-xs text-slate-500 font-medium">Balance: {displayAlgoBalance.toFixed(6)}</span>
                </div>
                <div className="relative mb-8">
                    <input
                        type="number"
                        value={amount}
                        onChange={e => setAmount(e.target.value)}
                        placeholder="0.00"
                        step="0.1"
                        min="0"
                        className="w-full p-4 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-lg font-semibold"
                    />
                    <button
                        onClick={() => setAmount(Math.max(0, displayAlgoBalance - 0.001).toFixed(6))}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-blue-600 bg-blue-100 hover:bg-blue-200 px-3 py-1.5 rounded-lg transition-colors"
                    >
                        MAX
                    </button>
                </div>

                <button
                    onClick={handlePreview}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-xl font-semibold flex items-center justify-center transition-all shadow-md shadow-blue-200"
                >
                    <SendIcon className="mr-2" size={20} /> Preview Transaction
                </button>
            </div>

            {/* Confirmation Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex justify-center items-center z-50 p-4">
                    <div className="bg-white max-w-md w-full rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                            <h3 className="font-bold text-lg text-slate-800">Confirm Transaction</h3>
                            {status === 'idle' && (
                                <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                                    <X size={20} />
                                </button>
                            )}
                        </div>

                        <div className="p-6">
                            {status === 'success' ? (
                                <div className="text-center py-6">
                                    <div className="w-16 h-16 bg-green-100 text-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <CheckCircle2 size={32} />
                                    </div>
                                    <h4 className="text-xl font-bold text-slate-800 mb-2">Transaction Sent!</h4>
                                    <p className="text-sm text-slate-500 mb-6">Your ALGO is on its way.</p>
                                    <div className="bg-slate-50 p-4 rounded-xl flex items-center justify-center border border-slate-100 mb-6">
                                        <span className="text-xs font-mono text-slate-600 break-all">{txId}</span>
                                    </div>
                                    <button
                                        onClick={() => setShowModal(false)}
                                        className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold transition-colors"
                                    >
                                        Done
                                    </button>
                                </div>
                            ) : (
                                <>
                                    <div className="bg-slate-50 rounded-2xl p-5 mb-6 border border-slate-100">
                                        <div className="flex justify-between mb-4 border-b border-slate-200 pb-4">
                                            <span className="text-slate-500 font-medium">Amount</span>
                                            <span className="font-bold text-xl text-slate-800">{amount} ALGO</span>
                                        </div>
                                        <div className="flex justify-between mb-4 border-b border-slate-200 pb-4">
                                            <span className="text-slate-500 font-medium">Network Fee</span>
                                            <span className="font-medium text-slate-700">~ 0.001 ALGO</span>
                                        </div>
                                        <div>
                                            <span className="text-slate-500 block text-xs mb-1 font-medium">To</span>
                                            <span className="font-mono text-xs text-slate-800 break-all">{receiver}</span>
                                        </div>
                                    </div>

                                    {status === 'error' && (
                                        <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-600 rounded-xl text-sm flex items-start">
                                            <AlertCircle size={18} className="mr-2 mt-0.5 shrink-0" />
                                            {errorMsg}
                                        </div>
                                    )}

                                    <p className="text-sm text-slate-600 mb-3 font-medium">Enter password to sign</p>
                                    <input
                                        type="password"
                                        value={password}
                                        onChange={e => setPassword(e.target.value)}
                                        placeholder="Wallet Password"
                                        disabled={status === 'signing' || status === 'sending'}
                                        className="w-full p-4 border border-slate-300 rounded-xl mb-6 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                                    />

                                    <div className="flex space-x-3">
                                        <button
                                            onClick={() => setShowModal(false)}
                                            disabled={status === 'signing' || status === 'sending'}
                                            className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-4 rounded-xl font-semibold disabled:opacity-50 transition-colors"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            onClick={handleConfirm}
                                            disabled={!password || status === 'signing' || status === 'sending'}
                                            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-xl font-semibold disabled:bg-blue-300 flex justify-center items-center transition-colors"
                                        >
                                            {status === 'signing' ? 'Signing...' : status === 'sending' ? 'Sending...' : 'Confirm'}
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
