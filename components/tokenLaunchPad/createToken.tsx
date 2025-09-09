import { ChangeEvent } from "react";

const CreateToken = ({
    name,
    setName,
    symbol,
    setSymbol,
    imgUrl,
    setImgUrl,
    supply,
    handleTokenSupplyChange,
    handleLaunchToken
}: {
    name: string;
    setName: React.Dispatch<React.SetStateAction<string>>;
    symbol: string;
    setSymbol: React.Dispatch<React.SetStateAction<string>>;
    imgUrl: string;
    setImgUrl: React.Dispatch<React.SetStateAction<string>>;
    supply: number;
    handleTokenSupplyChange: (e:ChangeEvent<HTMLInputElement>) => void;
    handleLaunchToken: () => void;
}) => {
  return (
    <div>           
    <input
        type='name'
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder='Enter token name'
        className='border p-2 rounded w-full mt-4 mb-2 bg-zinc-800 text-white'
    />  
  <input
        type='name'
        value={symbol}
        onChange={(e) => setSymbol(e.target.value)}
        placeholder='Enter token symbol'
        className='border p-2 rounded w-full mt-4 mb-2 bg-zinc-800 text-white'
    />  
  <input
        type='url'
        placeholder='Enter token Img Url'
        value={imgUrl}
        onChange={(e) => setImgUrl(e.target.value)}
        className='border p-2 rounded w-full mt-4 mb-2 bg-zinc-800 text-white'
    />  
  <input
        type='number'
        placeholder='Enter token supply'
        value={supply || ''}
        onChange={(e)=>handleTokenSupplyChange(e)}
        className='border p-2 rounded w-full mt-4 mb-2 bg-zinc-800 text-white'
    />  

    <button onClick={handleLaunchToken} className='bg-amber-500 text-white p-2 rounded hover:bg-amber-600 w-full mt-4'>
        Launch Token
        </button>
    </div>
  )
}

export default CreateToken;