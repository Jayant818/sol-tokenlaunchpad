import TokenLaunchPadWrapper from '@/components/tokenLaunchPad/pageWrapper'
import { Metadata } from 'next'
import React from 'react'

export const metadata: Metadata = {
    title: "Token Launchpad",
    description: "Launch your own token on Solana",
}

const page = () => {
  return (
    <>
        <TokenLaunchPadWrapper/>      
    </>
  )
}

export default page