import CryptoJS from 'crypto-js';

export const encryptData = (data: string, secret: string): string => {
    return CryptoJS.AES.encrypt(data, secret).toString();
};

export const decryptData = (encryptedData: string, secret: string): string => {
    const bytes = CryptoJS.AES.decrypt(encryptedData, secret);
    return bytes.toString(CryptoJS.enc.Utf8);
};
