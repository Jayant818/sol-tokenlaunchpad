"use client";
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { LAMPORTS_PER_SOL } from '@solana/web3.js';
import React from 'react'

const AirDrop = () => {
    const [amount, setAmount] = React.useState<number>(0);
    const [loading, setLoading] = React.useState<boolean>(false);
    
    const wallet = useWallet();
    const { connection } = useConnection();

    const handleAirdrop = async () => {
        if (loading) return; // Prevent multiple simultaneous requests
        
        setLoading(true);
        let signature = '';
        
        try {
            if (!wallet.connected) {
                alert("Please connect your wallet first");
                return;
            }
            
            if (amount <= 0 || isNaN(amount)) {
                alert("Please enter a valid amount greater than 0");
                return;
            }

            const walletPublicKey = wallet.publicKey;

            if (!walletPublicKey) {
                alert("Wallet public key is not available");
                return;
            }

            console.log("Requesting airdrop of", amount, "SOL to", walletPublicKey.toBase58());

            signature = await connection.requestAirdrop(walletPublicKey, amount * LAMPORTS_PER_SOL);

            console.log("Airdrop transaction signature:", signature);
            console.log(`Airdrop requested. Signature: ${signature}`);
            console.log(`View on explorer: https://explorer.solana.com/tx/${signature}?cluster=devnet`);

            const { blockhash, lastValidBlockHeight } = await connection.getLatestBlockhash();
            
            await connection.confirmTransaction({
                signature,
                blockhash,
                lastValidBlockHeight
            });
            
            console.log("Airdrop transaction confirmed.");
            alert(`✅ Airdrop of ${amount} SOL successful!`);
            
        } catch (error) {
            console.error("Airdrop failed:", error);
            
            // More specific error handling
            if (error instanceof Error) {
                if (error.message.includes('rate limit')) {
                    alert("Rate limit exceeded. Please try again later.");
                } else if (error.message.includes('insufficient funds')) {
                    alert("Airdrop faucet has insufficient funds. Try a smaller amount.");
                } else {
                    alert(`Airdrop failed: ${error.message}`);
                }
            } else {
                alert("Airdrop failed. Please try again later.");
            }
        } finally {
            setLoading(false);
        }
    }

    const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        if (value === '') {
            setAmount(0);
        } else {
            const numValue = Number(value);
            if (!isNaN(numValue) && numValue >= 0) {
                setAmount(numValue);
            }
        }
    }

    return (
        <>
            <h1 className='text-2xl font-bold'>AirDrop</h1>
            <p className='mt-2'>Get Test SOL For Free</p>
            <div>
                <input 
                    value={amount || ''} 
                    type='number' 
                    onChange={handleAmountChange}
                    placeholder='Enter amount' 
                    className='mt-2 p-2 bg-zinc-800 border border-zinc-700 rounded'
                    min="0"
                    step="0.1"
                    disabled={loading}
                />
                <button 
                    onClick={handleAirdrop} 
                    disabled={loading || !wallet.connected || amount <= 0}
                    className='ml-2 p-2 bg-amber-600 cursor-pointer hover:bg-amber-500 disabled:bg-amber-400 disabled:cursor-not-allowed text-white rounded'
                >
                    {loading ? 'Processing...' : 'GET SOL!'}
                </button>
            </div>
        </>
    )
}

export default AirDrop