import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { SystemProgram, Transaction } from '@solana/web3.js';
import React, { useState } from 'react'

const MintTokens = ({
    tokenPublicKey,
    ownerPublicKey
}: {
    tokenPublicKey: Buffer | undefined;
    ownerPublicKey: Buffer | undefined;
    }) => {
    
    const [amount, setAmount] = useState(0);
    const [receiverPublicAddress, setReceiverPublicAddress] = useState("");
    const { connection } = useConnection();

    const wallet = useWallet();

    const handleAmount = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        if (value === "") {
            setAmount(0);
        } else {
            const amount = Number(value);
            if (!isNaN(amount) && amount >= 0) {
                setAmount(amount);
            }
        }
    }


    const handleMintToken = () => {
        try {

            if (!wallet.publicKey) {
                alert("Please connect your wallet first");
                return;
            }

            const txn = new Transaction();

            // We need to mint tokens to the receiver's address 
            //  so we need to talk to the SPL Token program, but the user have mint authority so it needs to verify txn
            // also as SPL token program is not a system program, so we can't use it directly
            //  lets see methods for it in the SPL token library
            // Also first we need to mint tokens to a account we need to first create a associated token account for the receiver
            // Also we need to check if ATA already exists for the receiver, if not we need to create it
            // Then only we can mint tokens to the receiver's address


            // txn.add(
            //     SystemProgram.transfer({
            //         fromPubkey:
            //     })
            // )
        } catch (error) {
        }
    }
    
  return (
    <div>
        <h2>Mint Tokens</h2>    
          <input
              type="number"
              value={amount || ""}
              placeholder='Enter Your Amount'
          />
          
          <input
              type="text"
              placeholder='Enter Receiver Public Address'
              value={receiverPublicAddress}
              onChange={(e) => setReceiverPublicAddress(e.target.value)}
          />
          <button onClick={handleMintToken}>Mint Token</button>
    </div>
  )
}

export default MintTokens