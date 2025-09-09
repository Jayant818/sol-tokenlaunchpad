import React, { Dispatch, SetStateAction } from 'react'
import { tokenData } from './pageWrapper';

/*
So we have to implement the Swap Token Functionality 
Basically we have to implement what wallets swap tab look like 

Wallets also cut some fees when swapping tokens - so avoid using that swap on a exchange only

There will be 2 Input Fields
- Which Token to Swap
- Which Token to Swap To
- Amount of Token to Swap

After That we should get a quote price automatically from a DEX like Jupiter Aggregator
- After receiving the quote we can make the swap where we first ask Jupiter to create a transaction Object for us
- As there are multiple exchanges and Jupiter will choose one of them or may be there can be multiple routes
- So If we have to make the transaction in our codebase we need sdk of the exchanges, so its better to delegate to the Jupiter
- So Jupiter returns us Txn Object in base64 format, we change to binary after that we convert it into the Txn Object 
- we send the Txn to the Solana BC using our RPC Url.
*/

const SwapToken = ({
    tokenToSwap,
    setTokenToSwap,
    tokenAmount,
    setTokenAmount,
    tokenToSwapTo,
    setTokenToSwapTo,
    quoteAmount,
    setQuoteAmount,
    handleSwapToken,
    tokenList,
}: {
    tokenToSwap:string,
    setTokenToSwap:Dispatch<SetStateAction<string>>,
    tokenAmount:number,
    setTokenAmount:Dispatch<SetStateAction<number>>,
    tokenToSwapTo:string,
    setTokenToSwapTo: Dispatch<SetStateAction<string>>,
    quoteAmount: {
        outAmount:number
    };
    setQuoteAmount: Dispatch<SetStateAction<number>>,
    handleSwapToken: () => void;
    tokenList: tokenData[] | [];
}) => {
  return (
    <div>
          <div className='grid grid-cols-4 gap-4'>
              <input
                type='number'
                placeholder='Enter token Amount'
                value={tokenAmount}
                onChange={(e)=>setTokenAmount(Number(e.target.value))}
                className='border p-2 rounded w-full mt-4 mb-2 bg-zinc-800 text-white col-span-3'
            />  
              
            <select
                value={tokenToSwap}
                onChange={(e)=>setTokenToSwap(e.target.value)}
                className='border p-4 rounded w-full mt-4 mb-2 bg-zinc-800 text-white col-span-1'
              >
                  {
                      !tokenList.length ?
                      <option value="">No Tokens Available</option>
                      :
                      tokenList.map((token) => (
                          <option key={token.address} value={token.address}>
                              {token.name} ({token.symbol})
                          </option>
                      ))
                  }
            </select>  
          </div>
          <div  className='grid grid-cols-4 gap-4'>
          <input
                type='number'
                placeholder='Quote Amount'
                disabled={true} 
                value={quoteAmount?.outAmount}
                onChange={(e)=>setQuoteAmount(Number(e.target.value))}
                className='border p-2 rounded w-full mt-4 mb-2 bg-zinc-800 text-white col-span-3'
            />  
              
            <select
                value={tokenToSwapTo}
                onChange={(e)=>setTokenToSwapTo(e.target.value)}
                className='border p-2 rounded w-full mt-4 mb-2 bg-zinc-800 text-white col-span-1'
              >
                {
                      !tokenList.length ? <option value="">No Token Available</option> :
                          <>
                              {
                                  tokenList.map((token) => <option value={token.address} key={token.address}>{token.name} {token.symbol}</option>)
                              }
                          </>      
                }
            </select>  
          </div>
          <button onClick={handleSwapToken} className='bg-amber-500 text-white p-2 rounded hover:bg-amber-600 w-full mt-4'>
            Swap Token
        </button>
    </div>
  )
}

export default SwapToken