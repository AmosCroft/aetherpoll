/**
 * 钱包连接按钮组件
 */

"use client";

import { useWallet } from "../hooks/useWallet";
import { CHAIN_NAMES, SUPPORTED_CHAIN_IDS } from "../fhevm/constants";

export function WalletConnectButton() {
  const { account, chainId, isConnected, isConnecting, connect, disconnect, switchChain } =
    useWallet();

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const isCorrectChain =
    chainId === SUPPORTED_CHAIN_IDS.LOCALHOST || chainId === SUPPORTED_CHAIN_IDS.SEPOLIA;

  if (isConnected && account) {
    return (
      <div className="flex items-center gap-2">
        {/* 网络指示器 */}
        {chainId && (
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg glass text-sm">
            <div
              className={`w-2 h-2 rounded-full ${
                isCorrectChain ? "bg-green-500" : "bg-yellow-500"
              }`}
            />
            <span>
              {CHAIN_NAMES[chainId as keyof typeof CHAIN_NAMES] || `Chain ${chainId}`}
            </span>
          </div>
        )}

        {/* 账户地址 */}
        <div className="relative group">
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg glass hover:opacity-80 transition-opacity">
            <div className="w-2 h-2 rounded-full bg-green-500" />
            <span className="font-mono">{formatAddress(account)}</span>
          </button>

          {/* 下拉菜单 */}
          <div className="absolute right-0 mt-2 w-48 rounded-lg glass shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
            <div className="p-2">
              {!isCorrectChain && chainId && (
                <>
                  <button
                    onClick={() => switchChain(SUPPORTED_CHAIN_IDS.SEPOLIA)}
                    className="w-full text-left px-3 py-2 rounded hover:bg-white/10 transition-colors text-sm"
                  >
                    Switch to Sepolia
                  </button>
                  <button
                    onClick={() => switchChain(SUPPORTED_CHAIN_IDS.LOCALHOST)}
                    className="w-full text-left px-3 py-2 rounded hover:bg-white/10 transition-colors text-sm"
                  >
                    Switch to Localhost
                  </button>
                  <div className="my-2 border-t border-white/10" />
                </>
              )}
              <a
                href={`https://sepolia.etherscan.io/address/${account}`}
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full text-left px-3 py-2 rounded hover:bg-white/10 transition-colors text-sm"
              >
                View on Explorer
              </a>
              <button
                onClick={disconnect}
                className="w-full text-left px-3 py-2 rounded hover:bg-red-500/20 transition-colors text-sm text-red-400"
              >
                Disconnect
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <button
      onClick={connect}
      disabled={isConnecting}
      className="px-6 py-2 rounded-lg bg-primary hover:bg-primary/90 text-white font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
    >
      {isConnecting ? "Connecting..." : "Connect Wallet"}
    </button>
  );
}

