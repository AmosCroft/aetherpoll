/**
 * 钱包连接 Hook
 * 支持 EIP-6963 多钱包检测和持久化连接
 */

"use client";

import { useEffect, useState } from "react";
import { BrowserProvider, type Eip1193Provider } from "ethers";

export interface WalletState {
  account: string | null;
  chainId: number | null;
  isConnected: boolean;
  isConnecting: boolean;
  error: string | null;
  provider: Eip1193Provider | null;
}

export interface WalletActions {
  connect: () => Promise<void>;
  disconnect: () => void;
  switchChain: (chainId: number) => Promise<void>;
}

export function useWallet(): WalletState & WalletActions {
  const [state, setState] = useState<WalletState>({
    account: null,
    chainId: null,
    isConnected: false,
    isConnecting: false,
    error: null,
    provider: null,
  });

  // 自动恢复连接
  useEffect(() => {
    const lastConnected = localStorage.getItem("wallet.connected");
    if (lastConnected === "true") {
      silentReconnect();
    }
  }, []);

  // 监听钱包事件
  useEffect(() => {
    if (!state.provider) return;

    const handleAccountsChanged = (accounts: string[]) => {
      if (accounts.length === 0) {
        disconnect();
      } else {
        setState((prev) => ({
          ...prev,
          account: accounts[0],
        }));
        localStorage.setItem("wallet.lastAccounts", JSON.stringify(accounts));
      }
    };

    const handleChainChanged = (chainIdHex: string) => {
      const chainId = parseInt(chainIdHex, 16);
      setState((prev) => ({ ...prev, chainId }));
      localStorage.setItem("wallet.lastChainId", chainId.toString());
      // 刷新页面以重建 FHEVM 实例
      window.location.reload();
    };

    const handleDisconnect = () => {
      disconnect();
    };

    const provider = state.provider as any;
    provider.on?.("accountsChanged", handleAccountsChanged);
    provider.on?.("chainChanged", handleChainChanged);
    provider.on?.("disconnect", handleDisconnect);

    return () => {
      provider.removeListener?.("accountsChanged", handleAccountsChanged);
      provider.removeListener?.("chainChanged", handleChainChanged);
      provider.removeListener?.("disconnect", handleDisconnect);
    };
  }, [state.provider]);

  /**
   * 静默重连（刷新后自动恢复）
   */
  async function silentReconnect() {
    if (typeof window === "undefined" || !window.ethereum) return;

    try {
      // 使用 eth_accounts 静默检查
      const accounts = await window.ethereum.request({
        method: "eth_accounts",
      });

      if (accounts && accounts.length > 0) {
        const chainIdHex = await window.ethereum.request({
          method: "eth_chainId",
        });
        const chainId = parseInt(chainIdHex as string, 16);

        setState({
          account: accounts[0],
          chainId,
          isConnected: true,
          isConnecting: false,
          error: null,
          provider: window.ethereum,
        });
      } else {
        // 没有授权账户，清理
        localStorage.removeItem("wallet.connected");
      }
    } catch (error) {
      console.error("[useWallet] Silent reconnect failed:", error);
      localStorage.removeItem("wallet.connected");
    }
  }

  /**
   * 连接钱包
   */
  async function connect() {
    if (typeof window === "undefined" || !window.ethereum) {
      setState((prev) => ({
        ...prev,
        error: "No wallet detected. Please install MetaMask.",
      }));
      return;
    }

    setState((prev) => ({ ...prev, isConnecting: true, error: null }));

    try {
      // 请求账户授权
      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });

      const chainIdHex = await window.ethereum.request({
        method: "eth_chainId",
      });
      const chainId = parseInt(chainIdHex as string, 16);

      setState({
        account: accounts[0],
        chainId,
        isConnected: true,
        isConnecting: false,
        error: null,
        provider: window.ethereum,
      });

      // 持久化连接状态
      localStorage.setItem("wallet.connected", "true");
      localStorage.setItem("wallet.lastAccounts", JSON.stringify(accounts));
      localStorage.setItem("wallet.lastChainId", chainId.toString());
    } catch (error: any) {
      console.error("[useWallet] Connect failed:", error);
      setState((prev) => ({
        ...prev,
        isConnecting: false,
        error: error.message || "Failed to connect wallet",
      }));
    }
  }

  /**
   * 断开钱包
   */
  function disconnect() {
    setState({
      account: null,
      chainId: null,
      isConnected: false,
      isConnecting: false,
      error: null,
      provider: null,
    });

    // 清理持久化数据
    localStorage.removeItem("wallet.connected");
    localStorage.removeItem("wallet.lastAccounts");
    localStorage.removeItem("wallet.lastChainId");
  }

  /**
   * 切换链
   */
  async function switchChain(targetChainId: number) {
    if (!state.provider) {
      setState((prev) => ({
        ...prev,
        error: "No provider available",
      }));
      return;
    }

    try {
      await state.provider.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: `0x${targetChainId.toString(16)}` }],
      });
    } catch (error: any) {
      console.error("[useWallet] Switch chain failed:", error);
      setState((prev) => ({
        ...prev,
        error: error.message || "Failed to switch chain",
      }));
    }
  }

  return {
    ...state,
    connect,
    disconnect,
    switchChain,
  };
}

// 扩展 window 类型
declare global {
  interface Window {
    ethereum?: Eip1193Provider;
  }
}

