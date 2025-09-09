import React, { Dispatch, SetStateAction } from 'react'

const MintToken = ({
    mintAddress,
    setMintAddress,
    beneficierPublicKey,
    setBeneficierPublicKey,
    tokensToMint,
    setTokensToMint,
    mintToken,
}: {
    mintAddress: string;
    setMintAddress: Dispatch<SetStateAction<string>>;
    beneficierPublicKey: string;
    setBeneficierPublicKey: Dispatch<SetStateAction<string>>;
    tokensToMint: number;
    setTokensToMint: Dispatch<SetStateAction<number>>;
    mintToken: () => void;
}) => {
  return (
    <div>
        <input
        type='text'
        value={mintAddress}
        onChange={(e) => setMintAddress(e.target.value)}
        placeholder='Enter Your Token Mint Address'
        className='border p-2 rounded w-full mt-4 mb-2 bg-zinc-800 text-white'
          /> 
          
        <input
        type='text'
        value={beneficierPublicKey}
        onChange={(e) => setBeneficierPublicKey(e.target.value)}
        placeholder='Enter Your Beneficier Public Key'
        className='border p-2 rounded w-full mt-4 mb-2 bg-zinc-800 text-white'
        />

        <input
        type='number'
        value={tokensToMint}
        onChange={(e) => setTokensToMint(Number(e.target.value))}
        placeholder='Tokens to Mint to the Beneficier'
        className='border p-2 rounded w-full mt-4 mb-2 bg-zinc-800 text-white'
          /> 

          
        <button onClick={mintToken} className='bg-amber-500 text-white p-2 rounded hover:bg-amber-600 w-full mt-4'>
        Mint Token
        </button>
    </div>
  )
}

export default MintToken