import algosdk from 'algosdk';

export const bytesToBase64 = (bytes: Uint8Array): string => {
    let binary = '';
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary);
};

export const base64ToBytes = (base64: string): Uint8Array => {
    const binary_string = window.atob(base64);
    const len = binary_string.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
        bytes[i] = binary_string.charCodeAt(i);
    }
    return bytes;
};

export const generateWallet = () => {
    const account = algosdk.generateAccount();
    const mnemonic = algosdk.secretKeyToMnemonic(account.sk);
    return {
        address: account.addr.toString(),
        mnemonic,
        privateKeyBase64: bytesToBase64(account.sk),
    };
};

export const validateMnemonic = (mnemonic: string): boolean => {
    try {
        const account = algosdk.mnemonicToSecretKey(mnemonic);
        return !!account;
    } catch (error) {
        return false;
    }
};

export const getMnemonicFromBase64 = (base64Key: string): string => {
    const sk = base64ToBytes(base64Key);
    return algosdk.secretKeyToMnemonic(sk);
};

export const recoverWalletFromMnemonic = (mnemonic: string) => {
    const account = algosdk.mnemonicToSecretKey(mnemonic);
    return {
        address: account.addr.toString(),
        privateKeyBase64: bytesToBase64(account.sk),
    };
};
