import React, { useState } from 'react'
import { Wallet, ChevronDown, Copy, ExternalLink, Shield } from 'lucide-react'
import GoogleAuth from './GoogleAuth'

interface GoogleUser {
  id: string
  email: string
  name: string
  picture: string
  verified_email: boolean
}

const WalletConnect: React.FC = () => {
  const [isConnected, setIsConnected] = useState(false)
  const [walletAddress, setWalletAddress] = useState('')
  const [showDropdown, setShowDropdown] = useState(false)
  const [googleUser, setGoogleUser] = useState<GoogleUser | null>(null)

  const connectWallet = async () => {
    try {
      if (typeof window.ethereum !== 'undefined') {
        const accounts = await window.ethereum.request({
          method: 'eth_requestAccounts',
        })
        
        if (accounts.length > 0) {
          setWalletAddress(accounts[0])
          setIsConnected(true)
        }
      } else {
        alert('Please install MetaMask to connect your wallet')
      }
    } catch (error) {
      console.error('Error connecting wallet:', error)
    }
  }

  const disconnectWallet = () => {
    setIsConnected(false)
    setWalletAddress('')
    setShowDropdown(false)
  }

  const copyAddress = () => {
    navigator.clipboard.writeText(walletAddress)
    alert('Address copied to clipboard!')
  }

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`
  }

  const handleGoogleAuthChange = (user: GoogleUser | null) => {
    setGoogleUser(user)
  }

  return (
    <div className="flex items-center space-x-3">
      {/* Google Authentication */}
      <GoogleAuth onAuthChange={handleGoogleAuthChange} />
      
      {/* Wallet Connection */}
      {!isConnected ? (
        <button
          onClick={connectWallet}
          className="flex items-center space-x-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
        >
          <Wallet className="w-5 h-5" />
          <span className="hidden sm:inline">Connect Wallet</span>
        </button>
      ) : (
        <div className="relative">
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className="flex items-center space-x-2 bg-green-100 text-green-800 px-4 py-2 rounded-lg hover:bg-green-200 transition-colors border border-green-200 shadow-sm"
          >
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <span className="font-medium">{formatAddress(walletAddress)}</span>
            <ChevronDown className="w-4 h-4" />
          </button>

          {showDropdown && (
            <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
              <div className="p-4 border-b border-gray-100">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">Wallet Address</span>
                  <div className="flex items-center space-x-1">
                    <Shield className="w-4 h-4 text-green-500" />
                    <span className="text-xs text-green-600">Connected</span>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <code className="text-sm bg-gray-100 px-2 py-1 rounded flex-1 truncate">
                    {walletAddress}
                  </code>
                  <button
                    onClick={copyAddress}
                    className="p-1 hover:bg-gray-100 rounded"
                    title="Copy address"
                  >
                    <Copy className="w-4 h-4 text-gray-500" />
                  </button>
                </div>
              </div>
              
              <div className="p-2">
                <button
                  onClick={() => {
                    window.open(`https://etherscan.io/address/${walletAddress}`, '_blank')
                    setShowDropdown(false)
                  }}
                  className="w-full flex items-center space-x-2 px-3 py-2 text-left text-gray-700 hover:bg-gray-100 rounded-md transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>View on Etherscan</span>
                </button>
                
                <button
                  onClick={disconnectWallet}
                  className="w-full flex items-center space-x-2 px-3 py-2 text-left text-red-600 hover:bg-red-50 rounded-md transition-colors"
                >
                  <Wallet className="w-4 h-4" />
                  <span>Disconnect Wallet</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default WalletConnect
