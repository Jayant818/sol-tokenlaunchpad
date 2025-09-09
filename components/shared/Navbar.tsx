"use client";
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui'
import React from 'react'

const Navbar = () => {
  return (
      <nav className='flex justify-between items-center p-4 px-10 bg-zinc-800 text-white '>
        <div className='text-2xl font-bold'>Sol Token LaunchPad</div>
        <WalletMultiButton/>
      </nav>
  )
}

export default Navbar;