"use client";
import { WalletAdapterNetwork } from '@solana/wallet-adapter-base';
import { ConnectionProvider, WalletProvider } from '@solana/wallet-adapter-react';
import { WalletModalProvider } from '@solana/wallet-adapter-react-ui';
import { clusterApiUrl } from '@solana/web3.js';
import React, { useMemo } from 'react'
import "@solana/wallet-adapter-react-ui/styles.css";

const MyWalletProvider = ({children}:{children:React.ReactNode}) => {

  const network = WalletAdapterNetwork.Devnet;

  console.log("Network:", network);

  const endpoint = useMemo(()=>clusterApiUrl(network),[network])

  console.log('Endpoint:', endpoint);

  return (
    // This takes the enpoint and create a connection object and made it available to all
    <ConnectionProvider endpoint={"https://solana-devnet.g.alchemy.com/v2/ecQEcYrz4FT5_OPcjI-8xMBLFE_G3D9z"}>
      {/* This is for wallet management, it provides the necessary context for wallet-related operations */}
      <WalletProvider wallets={[]} autoConnect={true} >
        {/* This is responsible for Displaying Modal, and take care of a state Visible & setVisible */}
        <WalletModalProvider>
          {children}
        </WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  )
}

export default MyWalletProvider;