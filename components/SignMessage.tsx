import { ed25519 } from '@noble/curves/ed25519';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import React from 'react'

const SignMessage = () => {
    const [loading,setLoading] = React.useState<boolean>(false);
    const [message, setMessage] = React.useState<string>('');

    const wallet = useWallet();
    const { connection } = useConnection();

    const handleSignMessage = async () => {
        if (!wallet.publicKey) {
            alert("Please connect your wallet first");
            return;
        }    

        if (!wallet.signMessage) {
            alert("Your wallet does not support message signing");
            return;
        }
     
        const balance = await connection.getBalance(wallet.publicKey) ;
        if (balance === 0) {
            alert("Insufficient balance to sign a message");
            return;
        }
        
        // We have to sign the message first convert that to Uint8Array  
        
        const encoder = new TextEncoder();
        //  this converts the string to Uint8Array
        const encodedMessage = encoder.encode(message);

        if (!encodedMessage) {
            alert("Please enter a message to sign");
            return;
        }


        // Then we need to sign the message and send it to Wallet for confirmation
        setLoading(true);
        try {
            
            const signature = await wallet.signMessage(encodedMessage);
            console.log("Message signed successfully:", signature);
            alert("Message signed successfully!");

            //  This should be done on the server side, but for demo purposes, we will verify it here
            // Verify the signature 
            if (!ed25519.verify(signature, encodedMessage, wallet.publicKey.toBytes())) {
                alert("Signature verification failed!");
                return;
            }

            alert(`Signature verified successfully! ${signature}`);
        }catch(error) {
            console.error("Failed to sign message:", error);
            alert("Failed to sign message. Please try again.");
        }

    }

  return (
    <div>
        <h1 className='text-2xl font-bold mb-4'>Sign Message</h1>
          <input
            type="text"
            placeholder="Enter message to "
              className="border p-2 rounded w-80 mb-4"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            disabled={loading}
          />
          <button onClick={handleSignMessage} className='bg-amber-500 text-white p-2 rounded hover:bg-amber-600 disabled:cursor-not-allowed ' disabled={loading || !message}>
              Sign Message  
            </button>

    </div>
  )
}

export default SignMessage