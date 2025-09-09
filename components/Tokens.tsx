import React from 'react'

const Tokens = ({
    tokens,
}: {
        tokens: any[];
}) => {
    return (
      <>
            {tokens && 
            <div>You have {tokens.length} tokens</div>
                }
            {/* <button onClick={getTokens}>
                Get Your Tokens
            </button> */}
      </>
  )
}

export default Tokens