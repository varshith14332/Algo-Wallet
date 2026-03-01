import algosdk from 'algosdk';

const algodClient = new algosdk.Algodv2('', 'https://testnet-api.algonode.cloud', '');
const indexerClient = new algosdk.Indexer('', 'https://testnet-idx.algonode.cloud', '');

export const getBalance = async (address: string): Promise<number> => {
    try {
        const accountInfo = await algodClient.accountInformation(address).do();
        return Number(accountInfo.amount); // return in microAlgos
    } catch (error) {
        console.error('Error fetching balance:', error);
        return 0;
    }
};

export const getTransactionHistory = async (address: string) => {
    try {
        const response = await indexerClient.searchForTransactions().address(address).limit(15).do();
        return response.transactions;
    } catch (error) {
        console.error('Error fetching transactions:', error);
        return [];
    }
};

export const sendTransaction = async (
    fromAddress: string,
    toAddress: string,
    amountMicroAlgos: number,
    signCallback: (tx: algosdk.Transaction) => Promise<Uint8Array>
): Promise<string> => {
    const suggestedParams = await algodClient.getTransactionParams().do();

    const txn = algosdk.makePaymentTxnWithSuggestedParamsFromObject({
        sender: fromAddress,
        receiver: toAddress,
        amount: amountMicroAlgos,
        suggestedParams,
    });

    const signedTxn = await signCallback(txn);

    const txId = txn.txID().toString();
    await algodClient.sendRawTransaction(signedTxn).do();

    // Wait for confirmation
    await algosdk.waitForConfirmation(algodClient, txId, 4);

    return txId;
};
