import { useWallet } from '@solana/wallet-adapter-react';
import React from 'react'

const Balance = ({ balance }: { balance: number }) => {
    const { connected } = useWallet();

  return (
      <div className='text-2xl font-bold mb-4'>
          {connected
            ? `Your Balance: ${balance / 1e9} SOL`
            : 'Connect your wallet to see your balance'}
          <br />
         
    </div>
  )
}

export default Balance