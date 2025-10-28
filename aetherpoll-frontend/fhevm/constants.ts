/**
 * FHEVM 常量配置
 */

export const SDK_CDN_URL =
  "https://cdn.zama.ai/relayer-sdk-js/0.2.0/relayer-sdk-js.umd.cjs";

export const SUPPORTED_CHAIN_IDS = {
  LOCALHOST: 31337,
  SEPOLIA: 11155111,
} as const;

export const CHAIN_NAMES = {
  [SUPPORTED_CHAIN_IDS.LOCALHOST]: "Localhost",
  [SUPPORTED_CHAIN_IDS.SEPOLIA]: "Sepolia Testnet",
} as const;

export const RPC_URLS = {
  [SUPPORTED_CHAIN_IDS.LOCALHOST]: "http://localhost:8545",
  [SUPPORTED_CHAIN_IDS.SEPOLIA]: "https://rpc.sepolia.org",
} as const;

