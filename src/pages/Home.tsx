import { useState } from 'react';
import { Wallet, Download, ShieldCheck, ArrowRight, ArrowLeft } from 'lucide-react';
import { generateWallet, recoverWalletFromMnemonic, validateMnemonic } from '../utils/mnemonic';
import { encryptData } from '../utils/encryption';
import { useWalletStore } from '../store/walletStore';
import { useNavigate } from 'react-router-dom';

type Mode = 'select' | 'create' | 'import';

export default function Home() {
    const [mode, setMode] = useState<Mode>('select');

    // Create Wallet State
    const [step, setStep] = useState(1);
    const [mnemonic, setMnemonic] = useState<string>('');
    const [address, setAddress] = useState<string>('');
    const [privateKeyBase64, setPrivateKeyBase64] = useState<string>('');
    const [password, setPassword] = useState('');

    // Import Wallet State
    const [importMnemonic, setImportMnemonic] = useState('');

    const setWallet = useWalletStore(state => state.setWallet);
    const navigate = useNavigate();

    const handleStartCreate = () => {
        const wallet = generateWallet();
        setMnemonic(wallet.mnemonic);
        setAddress(wallet.address);
        setPrivateKeyBase64(wallet.privateKeyBase64);
        setMode('create');
        setStep(1);
    };

    const finalizeWallet = (addr: string, pkBase64: string, pass: string) => {
        const encrypted = encryptData(pkBase64, pass);
        setWallet(addr, encrypted);
        navigate('/dashboard');
    };

    const handleImport = () => {
        if (!validateMnemonic(importMnemonic)) {
            alert('Invalid mnemonic phrase!');
            return;
        }
        if (password.length < 6) {
            alert('Password must be at least 6 characters');
            return;
        }
        const wallet = recoverWalletFromMnemonic(importMnemonic);
        finalizeWallet(wallet.address, wallet.privateKeyBase64, password);
    };

    const handleCreateFinish = () => {
        if (password.length < 6) {
            alert('Password must be at least 6 characters');
            return;
        }
        finalizeWallet(address, privateKeyBase64, password);
    };

    if (mode === 'select') {
        return (
            <div className="max-w-md mx-auto mt-20 p-8 bg-white rounded-3xl shadow-xl flex flex-col items-center">
                <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mb-6">
                    <ShieldCheck size={40} className="text-blue-600" />
                </div>
                <h1 className="text-3xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 mb-3">Welcome to AlgoWeb</h1>
                <p className="text-slate-500 text-center mb-8 font-medium">A secure, non-custodial Algorand wallet for your web3 journey. Your keys, your crypto.</p>

                <button
                    onClick={handleStartCreate}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-xl font-semibold flex items-center justify-center transition-all shadow-lg shadow-blue-200 mb-4"
                >
                    <Wallet className="mr-3" size={20} />
                    Create New Wallet
                </button>

                <button
                    onClick={() => setMode('import')}
                    className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 py-4 rounded-xl font-semibold flex items-center justify-center transition-all"
                >
                    <Download className="mr-3" size={20} />
                    Import Existing Wallet
                </button>
            </div>
        );
    }

    if (mode === 'create') {
        return (
            <div className="max-w-lg mx-auto mt-12 p-8 bg-white rounded-3xl shadow-xl">
                <button onClick={() => setMode('select')} className="text-slate-400 hover:text-slate-700 flex items-center mb-6 transition-colors font-medium">
                    <ArrowLeft size={18} className="mr-1" /> Back
                </button>
                <h2 className="text-2xl font-bold mb-4 text-slate-800">Create New Wallet</h2>

                {step === 1 && (
                    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="p-5 bg-orange-50 border border-orange-200 rounded-2xl mb-8">
                            <h3 className="text-orange-800 font-bold mb-2 flex items-center">
                                <ShieldCheck size={18} className="mr-2" />
                                Secret Recovery Phrase
                            </h3>
                            <p className="text-orange-700 text-sm mb-5 font-medium leading-relaxed">
                                Write down these 25 words in order. Never share them with anyone. We will not be able to recover them for you if lost.
                            </p>
                            <div className="grid grid-cols-3 gap-3 bg-white p-5 rounded-xl border border-orange-100 shadow-inner">
                                {mnemonic.split(' ').map((word, i) => (
                                    <div key={i} className="flex">
                                        <span className="text-slate-300 w-7 text-xs font-mono">{i + 1}.</span>
                                        <span className="font-semibold text-slate-700 text-sm">{word}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <button
                            onClick={() => setStep(2)}
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-xl font-semibold flex items-center justify-center transition-all shadow-lg shadow-blue-200"
                        >
                            I saved my recovery phrase <ArrowRight className="ml-2" size={20} />
                        </button>
                    </div>
                )}

                {step === 2 && (
                    <div className="animate-in fade-in slide-in-from-right-8 duration-500">
                        <p className="text-slate-600 mb-6 font-medium">Set a password to locally encrypt your wallet on this device.</p>
                        <input
                            type="password"
                            placeholder="Enter at least 6 characters"
                            className="w-full p-4 border border-slate-300 rounded-xl mb-8 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50 transition-all font-medium"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                        <button
                            onClick={handleCreateFinish}
                            disabled={password.length < 6}
                            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white py-4 rounded-xl font-semibold transition-all shadow-lg shadow-blue-200 disabled:shadow-none"
                        >
                            Encrypt & Create Wallet
                        </button>
                    </div>
                )}
            </div>
        );
    }

    if (mode === 'import') {
        return (
            <div className="max-w-lg mx-auto mt-12 p-8 bg-white rounded-3xl shadow-xl animate-in fade-in slide-in-from-bottom-4 duration-500">
                <button onClick={() => setMode('select')} className="text-slate-400 hover:text-slate-700 flex items-center mb-6 transition-colors font-medium">
                    <ArrowLeft size={18} className="mr-1" /> Back
                </button>
                <h2 className="text-2xl font-bold mb-2 text-slate-800">Import Wallet</h2>
                <p className="text-slate-500 mb-6 font-medium">Enter your 25-word Algorand recovery phrase.</p>

                <textarea
                    className="w-full p-5 border border-slate-300 rounded-2xl mb-6 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50 transition-all resize-none h-40 font-medium text-slate-700"
                    placeholder="Enter word1 word2 word3..."
                    value={importMnemonic}
                    onChange={(e) => setImportMnemonic(e.target.value)}
                />

                <p className="text-slate-500 mb-3 font-medium">Set a password to locally encrypt your wallet on this device.</p>
                <input
                    type="password"
                    placeholder="New Password"
                    className="w-full p-4 border border-slate-300 rounded-xl mb-8 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50 transition-all font-medium"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />

                <button
                    onClick={handleImport}
                    disabled={!importMnemonic || password.length < 6}
                    className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white py-4 rounded-xl font-semibold transition-all shadow-lg shadow-blue-200 disabled:shadow-none"
                >
                    Import & Encrypt Wallet
                </button>
            </div>
        );
    }

    return null;
}
