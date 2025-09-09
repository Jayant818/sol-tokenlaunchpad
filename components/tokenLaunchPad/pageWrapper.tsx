"use client";
import {  ASSOCIATED_TOKEN_PROGRAM_ID, createAssociatedTokenAccount, createAssociatedTokenAccountIdempotentInstruction, createAssociatedTokenAccountInstruction, createInitializeMetadataPointerInstruction, createInitializeMint2Instruction, createMintToCheckedInstruction, createMintToInstruction, ExtensionType, getAssociatedTokenAddressSync, getMintLen, LENGTH_SIZE, MINT_SIZE, mintToInstructionData, TOKEN_2022_PROGRAM_ID, TOKEN_PROGRAM_ID, TYPE_SIZE } from '@solana/spl-token';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { Keypair, PublicKey, SystemProgram, Transaction, TransactionMessage, VersionedTransaction } from '@solana/web3.js';
import { createInitializeInstruction, pack } from '@solana/spl-token-metadata';
import React, { useEffect, useState } from 'react'
import CreateToken from './createToken';
import MintToken from './MintToken';
import SwapToken from './SwapToken';
import axios from 'axios';


const tabs = [
    "Create Token",
    "Mint Tokens",
    "Swap Tokens",
    "Transfer Tokens",
]

enum TokenLaunchPadTabs { 
    Create = "Create Token",
    Mint = "Mint Tokens",
    Swap = "Swap Tokens",
    Transfer = "Transfer Tokens"
}

const GET_QUOTE_URL = 'https://quote-api.jup.ag/v6/quote';

export interface tokenData {
    name: string; 
    symbol: string;
    address: string; 
    chainId: number;
    decimals: number; 
    logoURI: string;
    id: string;
}


const TokenLaunchPadWrapper = () => {

    const [name, setName] = React.useState<string>("");
    const [symbol, setSymbol] = React.useState<string>("");
    const [imgUrl, setImgUrl] = React.useState<string>("");
    const [supply, setSupply] = React.useState<number>(0);
    const [selectedTab, setSelectedTab] = React.useState<string>("Create Token");
    const [mintAddress, setMintAddress] = React.useState<string>("");
    const [beneficierPublicKey, setBeneficierPublicKey] = React.useState<string>("");
    const [tokensToMint, setTokensToMint] = React.useState<number>(0);

    // Swap Token State
    const [tokenToSwap, setTokenToSwap] = useState("So11111111111111111111111111111111111111112");
    const [tokenAmount, setTokenAmount] = useState(0);
    const [tokenToSwapTo, setTokenToSwapTo] = useState("Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB");
    const [quoteAmount, setQuoteAmount] = useState<{outAmount:number}>({outAmount:0});
    const [tokensList, setTokensList] = useState<tokenData[] | []>([]);

    const { connection } = useConnection();

    const wallet = useWallet();

    const handleTokenSupplyChange = (e: React.ChangeEvent<HTMLInputElement>) => { 
        const value = e.target.value;

        if (value === '') {
            setSupply(0);
        } else {
            const numValue = Number(value);
            if (!isNaN(numValue) && numValue >= 0) {
                setSupply(numValue);
            } else {
                alert("Please enter a valid number for token supply");
            }
        }
    }

    useEffect(() => {
        async function fetchAllTokens() {
            try {
                const res = await axios.get("https://lite-api.jup.ag/tokens/v1/tagged/verified")
                // console.log("Res", res.data.tokens);
                // setTokensList(res.data.tokens);
                setTokensList(res.data)
            }
            catch (error) {
                console.error("Unable to fetch Tokens", error);
            }
        }
        fetchAllTokens()
    },[])

    useEffect(() => {
        if (!tokenToSwap || !tokenAmount || !tokenToSwapTo) {
            return;
        }

        if (!wallet.publicKey) {
            alert("wallet is not connected");
            return;
        }

        // Get the Address of the Selected Token Address 
        // const tokenToSwapAddress = await connection.getTo


        const uri = `${GET_QUOTE_URL}?inputMint=${tokenToSwap}&outputMint=${tokenToSwapTo}&amount=${tokenAmount}&slippageBps=50`

        async function fetchQuoteDetails(){
            const res = await axios.get(uri);
            // console.log("Quote Price", res);
            setQuoteAmount(res.data);
        }

        fetchQuoteDetails()
        

        // Make a api call to Jupiter  to fetch the quote price

    },[tokenToSwap,tokenAmount,tokenToSwapTo,wallet.publicKey,connection])

    const handleLaunchToken = async () => {

        try {
            
        if (!wallet.publicKey) {
            alert("Please connect your wallet first");
            return;
        }

        if(!wallet.signTransaction) {
            alert("Wallet does not support signing transactions");
            return;
        }

        // We have a Create Mint Function in the SPL token library
        
        // * @param connection      Connection to use
        // * @param payer           Payer of the transaction and initialization fees
        // * @param mintAuthority   Account or multisig that will control minting
        // * @param freezeAuthority Optional account or multisig that can freeze token accounts
        // * @param decimals        Location of the decimal place
        // * @param keypair         Optional keypair, defaulting to a new random one
        // * @param confirmOptions  Options for confirming the transaction
        // * @param programId       SPL Token program account
        
        // It asks for these things:
        // 1. Connection : Connection to solana network : Alchemy, QuickNode RPC URL
        // 2. Payer : The account that will pay the txn fees and pay the rent for the mint account , In our case it will be the person who is launching the token, so we need their wallet public key'
        // 3. Mint Authority : The Public key of the account that will control minting/creating new tokens
        // 4. Freeze Authority : Optional, the Public key of the account that can freeze token accounts
        // 5. Decimals : The number of decimal places for the token,
        // 6. Keypair : Keypair [publicAddresss and privateAddress] of the mint account, if not provided, a new random one will be generated
        // 7. Confirm Options : Options for confirming the transaction, like commitment level, retries , preflight checks etc
        // 8. Program ID : The SPL Token program account, default is TOKEN_PROGRAM_ID , we can also suse TOKEN_2022_PROGRAM_ID if we want to use the new token standard

            
          // Create new keypair for the mint account
        const newKeyPair = Keypair.generate();
               
        // Create Metadata object 
        const metadata = {
            mint: newKeyPair.publicKey,
            update_authority: wallet.publicKey,
            name: name,
            symbol: symbol,
            uri: "https://cdn.100xdevs.com/metadata.json",
            additionalMetadata:[],
        }    


        // STEPS FOR CREATING A MINT ACCOUNT
        // 1. GET THE MINIMUM BALANCE FOR RENT EXEMPT MINT ACCOUNT
        // It tell Min balance req. to create a mint account , It tells for account space of MINT_SIZE
        const mintLen = getMintLen([ExtensionType.MetadataPointer]);
        const metadataLen = TYPE_SIZE + LENGTH_SIZE + pack(metadata).length;
        const lamports = await connection.getMinimumBalanceForRentExemption(mintLen+metadataLen);
        
        const txn = new Transaction();
        
        const { 
            blockhash,lastValidBlockHeight
        } = await connection.getLatestBlockhash();    

      

        txn.add(
            // Tell solana system program to create a new account
            SystemProgram.createAccount({
                // User Public Key
                fromPubkey: wallet.publicKey,
                space: mintLen,
                lamports: lamports,
                // We need to provide the new account public key
                newAccountPubkey: newKeyPair.publicKey,
                programId: TOKEN_2022_PROGRAM_ID,
            })
        );

        /**
         * Construct an Initialize MetadataPointer instruction
         *
         * @param mint            Token mint account
         * @param authority       Optional Authority that can set the metadata address
         * @param metadataAddress Optional Account address that holds the metadata
         * @param programId       SPL Token program account
         *
         * @return Instruction to add to a transaction
         */
        txn.add(
            // initialize the MetaData Pointer extension
            createInitializeMetadataPointerInstruction(
                newKeyPair.publicKey,
                wallet.publicKey,
                newKeyPair.publicKey,
                TOKEN_2022_PROGRAM_ID
            )
        )
            
        txn.add(
            // Now we need to initialize the mint account with some data 
            // This needs Mint Public keys, Decimals, Mint Authority, Freeze Authority and Program ID
            createInitializeMint2Instruction(
                newKeyPair.publicKey,
                9,
                wallet.publicKey, // Mint Authority is the wallet public key
                wallet.publicKey, // Freeze authority
                TOKEN_2022_PROGRAM_ID, // Program ID
            )
        )
        
        /**
         * Initializes a TLV entry with the basic token-metadata fields.
         *
         * Assumes that the provided mint is an SPL token mint, that the metadata
         * account is allocated and assigned to the program, and that the metadata
         * account has enough lamports to cover the rent-exempt reserve.
            programId: PublicKey;
            metadata: PublicKey;
            updateAuthority: PublicKey;
            mint: PublicKey;
            mintAuthority: PublicKey;
            name: string;
            symbol: string;
            uri: string;
         */
        txn.add(
            createInitializeInstruction({
                mint: newKeyPair.publicKey,
                mintAuthority: wallet.publicKey,
                metadata: newKeyPair.publicKey,
                updateAuthority: wallet.publicKey,
                name: metadata.name,
                symbol: metadata.symbol,
                uri: metadata.uri,
                programId: TOKEN_2022_PROGRAM_ID,
            })
        )
            
        txn.recentBlockhash = blockhash;
        txn.feePayer = wallet.publicKey;    

        // Now we need to sign the transaction and it will be signed by the payer/user and the mint account 
        // It is needed cuz we are transferring lamports from the payer to the mint account and also initializing the mint account
        txn.partialSign(newKeyPair);

        const signedTxn = await wallet.signTransaction(txn);

        
        console.log("Signed Transaction: ", signedTxn);
            
        // send the txn to the network
            const signature = await connection.sendRawTransaction(signedTxn.serialize());
            console.log("Transaction Signature: ", signature);

            // Confirm the txn

            // await connection.confirmTransaction({
            //     blockhash,
            //     lastValidBlockHeight,
            //     signature,

            // }, "confirmed")

            setTimeout(async() => {
                const txStatus = await connection.getSignatureStatus(signature);

                if(txStatus.value?.confirmationStatus === 'finalized' || txStatus.value?.confirmationStatus === 'confirmed') {
                    console.log("Token launched successfully!");
                    alert(`Token launched! Mint Address: ${newKeyPair.publicKey.toBase58()}`);
                } else {
                    console.log("Transaction not confirmed yet, check explorer for details.");
                }
            },3000)
            
            
        }catch (error) {
            console.log("Error launching token:", error);
            alert("Failed to launch token. Check console for details.");
            return; 
        }
    }


    const mintToken = async () => {

        try {
            
      

        if(!wallet.publicKey) {
            alert("Please connect your wallet first");
            return;
        }

        // To mint a token what are the thing to be done
        // 1. Token Public Address
        // 2. User Public Address jiska PDA kholna hai
        // 3. Program ID - In this it will be Associated Token account program
        // 4. TOKEN PROGRAM ADDRESS

        
        // PDA - Token PUBLIC ID + USER PUBLIC ADD + PROGRAM ID + Token Program ID

        // Let's first calculate the PDA for the associated token account
        const associatedTokenAddress = await getAssociatedTokenAddressSync(
            new PublicKey(mintAddress),
            new PublicKey(beneficierPublicKey),
            false,
            TOKEN_2022_PROGRAM_ID,
            ASSOCIATED_TOKEN_PROGRAM_ID
        )

        console.log("User Associated Token Address ", associatedTokenAddress.toBase58());

        // Instrcuting Solana to create the associated token account
        const transaction = new Transaction().add(
            createAssociatedTokenAccountIdempotentInstruction(
                wallet.publicKey, // Payer
                associatedTokenAddress, // Associated Token Address
                new PublicKey(beneficierPublicKey), // Owner of the new account
                new PublicKey(mintAddress), // Mint for the account
                TOKEN_2022_PROGRAM_ID, // SPL Token program account
                ASSOCIATED_TOKEN_PROGRAM_ID // SPL Associated Token program account
            )
        )

        await wallet.sendTransaction(transaction, connection);
        
        // After Creating we have to mint tokens to that PDA
        const transaction2 = new Transaction().add(
            createMintToInstruction(
                new PublicKey(mintAddress),
                associatedTokenAddress,
                wallet.publicKey, // Mint Authority,
                tokensToMint, // Amount of tokens to mint
                [], // Signers, if any
                TOKEN_2022_PROGRAM_ID // SPL Token program account
            )
        )

        await wallet.sendTransaction(transaction2, connection);

    } catch (e:any) {
        alert(`Getting Error, ${e?.message}`)
        console.log("Error", e);
    }

        
    }

    const handleSwapToken = async () => {

        try {
            
     
            if (!wallet.publicKey) {
                alert("Connect Your Wallet");
                return;
            }

            // Get the Txn Object 
            const requestBody = {
                quoteResponse: quoteAmount,
                userPublicKey: wallet.publicKey.toString(),
                // Warp and Unwrap SOL is a boolean value that tells whether to wrap and unwrap SOL or not
                // Wrapping means SOL get converted to WSOL (Wrapped SOL) and Unwrapping means WSOL get converted back to SOL
                // The Agregator can handle SPL-compliant standards, however SOL is a native token and it needs to be wrapped to be used in the SPL Token standard
                // So, if we are swapping SOL to some other token, we need to wrap it
                // If we are swapping some other token to SOL, we need to unwrap it
                wrapAndUnwrapSol: true,
            };

            // It is in the format of the Base64 
            //   "swapTransaction": "AQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAQAJD70K2P2c+RKPEJSExrBqpOksfLbI3cBfeD0np/2/G3mTGZGZZj5ELjUn
            const {data:{swapTransaction}} = await axios.post("https://quote-api.jup.ag/v6/swap", requestBody, {
                headers: {
                    'Content-Type': 'application/json',
                }
            });

            // Convert that to Uint8Array/binary
            const swapTransactionBuff = Buffer.from(swapTransaction, 'base64');
            console.log("Swap Transaction Buffer", swapTransactionBuff);

            const txn = VersionedTransaction.deserialize(swapTransactionBuff);

            console.log("Swap Transaction", txn);

            // const txnMessage = new TransactionMessage({
            //     recentBlockhash: blockhash,
            //     payerKey: wallet.publicKey,
            //     instructions: txn,
            // })

            // const finalTxn = new VersionedTransaction()

            const data = await wallet.sendTransaction(txn, connection, {
                preflightCommitment: 'processed',
                skipPreflight:false,
            });

            const getLatestBlockhash = await connection.getLatestBlockhash();
            console.log("Latest Blockhash", getLatestBlockhash);

            console.log("Swap Transaction Signature", data);

            const confirmation = await connection.confirmTransaction({
                signature: data,
                blockhash: getLatestBlockhash.blockhash,
                lastValidBlockHeight: getLatestBlockhash.lastValidBlockHeight,
            }, "confirmed");

            if (confirmation.value.err) {
                console.error("Transaction failed:", confirmation.value.err);
                alert("Transaction failed. Check console for details.");
                return;
            }

            console.log("Transaction confirmed successfully:", confirmation);
            alert("Token swapped successfully!");
            console.log("Transaction Signature:", data);
            


            console.log("Confirmation", confirmation);
        } catch (error) {
            console.error("Error in handleSwapToken:", error);
            alert("Failed to swap token. Check console for details.");
        }
    }

  return (
      <div className='flex w-full h-full items-center justify-center fle-col gap-4'>
        
        <div className='w-[60%] border-2 rounded-xl mt-10 p-6'>
              {/* <h1 className='text-center text-2xl '>Launch Your Own Token</h1>  */}
              <div>
                  {tabs.map((tab, index) => (
                      <button
                          key={index}
                          className={` text-white cursor-pointer p-2 rounded mr-2 hover:bg-zinc-700 ${selectedTab === tab ? "bg-zinc-500" : "bg-zinc-800"}`}
                          onClick={() => setSelectedTab(tab)}
                      >
                          {tab}
                      </button>
                  ))}
              </div>
              <h1 className='text-center text-2xl mt-4 mb-4'>{selectedTab}</h1>
              {
                  selectedTab === "Create Token" ? 
                      <CreateToken
                          imgUrl={imgUrl}
                          handleLaunchToken={handleLaunchToken}
                          handleTokenSupplyChange={handleTokenSupplyChange}
                          name={name}
                          setImgUrl={setImgUrl}
                          setName={setName}
                          setSymbol={setSymbol}
                          supply={supply}
                          symbol={symbol}
                      />
                      : selectedTab === "Mint Tokens" ?
                          <MintToken
                              beneficierPublicKey={beneficierPublicKey}
                              mintAddress={mintAddress}
                              setBeneficierPublicKey={setBeneficierPublicKey}
                              setMintAddress={setMintAddress}
                              setTokensToMint={setTokensToMint}
                              tokensToMint={tokensToMint}
                              mintToken={mintToken}
                              
                          />
                          : selectedTab === TokenLaunchPadTabs.Swap ?
                            <SwapToken
                                tokenToSwap={tokenToSwap}
                                setTokenToSwap={setTokenToSwap}
                                tokenAmount={tokenAmount}
                                setTokenAmount={setTokenAmount}
                                tokenToSwapTo={tokenToSwapTo}
                                setTokenToSwapTo={setTokenToSwapTo}
                                quoteAmount={quoteAmount}
                                setQuoteAmount={setQuoteAmount}
                                handleSwapToken={handleSwapToken}
                                tokenList = {tokensList}
                            />
                            :
                            <></>
              }
                  
        </div>    
    </div>
  )
}

export default TokenLaunchPadWrapper