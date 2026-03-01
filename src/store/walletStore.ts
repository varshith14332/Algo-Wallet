import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface WalletState {
    address: string | null;
    encryptedPrivateKey: string | null;
    balance: number;

    setWallet: (address: string, encryptedPrivateKey: string) => void;
    setBalance: (balance: number) => void;
    clearWallet: () => void;
}

export const useWalletStore = create<WalletState>()(
    persist(
        (set) => ({
            address: null,
            encryptedPrivateKey: null,
            balance: 0,

            setWallet: (address, encryptedPrivateKey) => set({ address, encryptedPrivateKey }),
            setBalance: (balance) => set({ balance }),
            clearWallet: () => set({ address: null, encryptedPrivateKey: null, balance: 0 }),
        }),
        {
            name: 'algo-wallet-storage',
            // We only persist address and encryptedPrivateKey, balance is fetched dynamically
            partialize: (state) => ({
                address: state.address,
                encryptedPrivateKey: state.encryptedPrivateKey
            }),
        }
    )
);
