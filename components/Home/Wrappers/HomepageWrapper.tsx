"use client";
import AirDrop from '@/components/AirDrop'
import Balance from '@/components/Balance'
import MintTokens from '@/components/MintTokens';
import SignMessage from '@/components/SignMessage';
import Tokens from '@/components/Tokens';
import TransferToken from '@/components/TransferToken';
import { TOKEN_PROGRAM_ID } from '@solana/spl-token';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import React, { useEffect, useState } from 'react'

const HomepageWrapper = () => {

    const [balance, setBalance] = React.useState<number>(0);
    const [tokens, setTokens] = useState([]);
    const { connection } = useConnection();
    const { publicKey } = useWallet();
    
   
    useEffect(() => {

        if (!publicKey) {
            setBalance(0);
            return;
        }

        const fetchBalance = async () => {
            try {

                const response = await connection.getBalance(publicKey);
                setBalance(response);
            } catch (error) {
                console.error("Failed to fetch balance:", error);
            }
        };

        const fetchTokens = async() => {
            const tokens = await connection.getTokenAccountsByOwner(publicKey, {
                programId:TOKEN_PROGRAM_ID
            })

            // // 1. Get all accounts owned by the TOKEN_PROGRAM_ID
            // const accounts = await connection.getParsedProgramAccounts(TOKEN_PROGRAM_ID);
            // console.log(accounts);
            
            console.log(tokens)
            // @ts-ignore
            setTokens(tokens.value);
        }


        fetchBalance();
        fetchTokens();
    }, [publicKey, connection]);

  return (
    <div>
        <div className="flex flex-col mx-20 mt-4">
              
              <Balance balance={balance} />
              <Tokens tokens={tokens} />
              <AirDrop />
              <TransferToken />
              <SignMessage />
              {/* {
                  tokens && 
              <MintTokens tokenPublicKey={token?.pubKey} ownerPublicKey={token?.account?.owner} />
              } */}
              
      </div>
    </div>
  )
}

export default HomepageWrapper