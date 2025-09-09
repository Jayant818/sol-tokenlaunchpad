"use client";
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { LAMPORTS_PER_SOL, PublicKey, Transaction } from '@solana/web3.js';
import React from 'react'
import { SystemProgram } from '@solana/web3.js';

const TransferToken = () => {
    const [to, setTo] = React.useState<string>('');
    const [amount, setAmount] = React.useState<number>(0);
    const [loading, setLoading] = React.useState<boolean>(false);
    const { connected, publicKey, sendTransaction } = useWallet();
    const { connection } = useConnection();
    
    const transferFunds = async () => {
        if (loading) return;
        setLoading(true);
        
        try {
            if (!connected || !publicKey) {
                alert("Connect Your Wallet First");
                return;
            }

            if (amount <= 0) {
                alert("Amount should be greater than 0");
                return; // Add return statement here
            }

            // Validate the recipient address
            let toPubkey: PublicKey;
            try {
                toPubkey = new PublicKey(to);
            } catch (error) {
                alert("Invalid recipient address");
                return;
            }

            // Check if sender has sufficient balance
            const balance = await connection.getBalance(publicKey);
            const transferAmount = amount * LAMPORTS_PER_SOL;
            
            if (balance < transferAmount) {
                alert(`Insufficient balance. You have ${balance / LAMPORTS_PER_SOL} SOL`);
                return;
            }

            console.log("Creating transaction...");
            
            const transaction = new Transaction();
            
            transaction.add(
                SystemProgram.transfer({
                    fromPubkey: publicKey,
                    toPubkey: toPubkey,
                    lamports: transferAmount,
                })
            );

            // Get recent blockhash
            const { blockhash, lastValidBlockHeight } = await connection.getLatestBlockhash();
            transaction.recentBlockhash = blockhash;
            transaction.feePayer = publicKey;

            console.log("Sending transaction...");
            
            // Send transaction and get signature
            const signature = await sendTransaction(transaction, connection);
            
            console.log("Transaction sent:", signature);
            console.log(`View on explorer: https://explorer.solana.com/tx/${signature}?cluster=devnet`);

             // Simple confirmation approach - just notify user and let them check explorer
             alert(`🚀 Transaction sent! Signature: ${signature.slice(0, 8)}...`);

            // Wait for transaction confirmation
            // console.log("Confirming transaction...");
            // const confirmation = await connection.confirmTransaction({
            //     signature,
            //     blockhash,
            //     lastValidBlockHeight
            // },"confirmed");

            // if (confirmation.value.err) {
            //     throw new Error(`Transaction failed: ${confirmation.value.err}`);
            // }

            // console.log("Transaction confirmed!");
            // alert(`✅ Successfully sent ${amount} SOL to ${to}`);

            setTimeout(async () => { 
                try {
                    const txStatus = await connection.getSignatureStatus(signature);

                    if(txStatus.value?.confirmationStatus === 'finalized' || txStatus.value?.confirmationStatus === 'confirmed') {
                        alert(`✅ Transaction confirmed! Signature: ${signature}`);
                    }
                } catch (error) {
                    console.error("Error during confirmation:", error);
                    alert("Transaction confirmation failed. Please check the explorer for details.");
                }
            }, 5000);
            
            // Reset form
            setTo('');
            setAmount(0);

        } catch (error:any) {
            console.error("Transfer failed:", error);
            
            // Handle specific wallet errors
            if (error.message?.includes('User rejected')) {
                alert("Transaction was rejected by user");
            } else if (error.message?.includes('not authorized')) {
                alert("Wallet not authorized. Please reconnect your wallet.");
            } else if (error.message?.includes('insufficient funds')) {
                alert("Insufficient funds for transaction");
            } else {
                alert(`Transfer failed: ${error.message || 'Unknown error'}`);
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
        <div className='flex flex-col gap-4 p-4 w-fit'>
            <div className='text-lg font-semibold'>Transfer SOL</div>      
            <input 
                placeholder='Recipient address' 
                value={to} 
                onChange={(e) => setTo(e.target.value)} 
                className='border p-2 rounded w-80' 
                type='text'
                disabled={loading}
            />
            <input
                placeholder='Amount (SOL)'
                value={amount || ''} 
                onChange={handleAmountChange} 
                className='border p-2 rounded' 
                type='number'
                min="0"
                step="0.001"
                disabled={loading}
            />
            <button 
                disabled={!connected || loading || !to || amount <= 0} 
                className='bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed text-white p-2 rounded transition-colors' 
                onClick={transferFunds}
            >
                {loading ? 'Processing...' : 'Transfer SOL'}
            </button>  
        </div>
    )
}

export default TransferToken;