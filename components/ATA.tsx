import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { SystemProgram, Transaction } from '@solana/web3.js';
import React from 'react'

const ATA = () => {

    const [mintAddress, setMintAddress] = React.useState<string>("");

    const wallet = useWallet();
    const {connection} = useConnection();

    const handleCreateATA = async () => {
        if(!wallet.publicKey) {
            alert("Please connect your wallet first");
            return;
        }

        if(!wallet.signTransaction) {
            alert("Wallet does not support signing transactions");
            return;
        }

        try {
            const txn = new Transaction();

            // Get the Rent needed to create the ATA
            const rentExemption = await connection.getMinimumBalanceForRentExemption(ATA_SIZE)
            // txn.add(
            //     // SystemProgram.createAccount({
            //     //     fromPubkey: wallet.publicKey,

            //     // })
            // )
        }catch (error) {
            console.error("Error creating ATA:", error);
            alert("Failed to create ATA. Please try again.");
        }
    }

  return (
      <div>
          <h1>Create Your ATA Account</h1>
          <input
              type="text"
              placeholder='Enter Mint Address'
              value={mintAddress}
              onChange={(e) => setMintAddress(e.target.value)}
          />
          <button>Create Your Mint Account</button>
      </div>
  )
}

export default ATA;