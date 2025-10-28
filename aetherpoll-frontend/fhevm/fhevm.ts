/**
 * FHEVM 实例管理
 * 参考 frontend/fhevm/internal/fhevm.ts
 * 
 * 支持两种模式：
 * 1. Mock 模式 (chainId=31337 + fhevm_relayer_metadata) - 使用 @fhevm/mock-utils
 * 2. Real 模式 (其他链) - 使用 @zama-fhe/relayer-sdk
 */

import { JsonRpcProvider, type Eip1193Provider, isAddress } from "ethers";
import type { FhevmInstance } from "./fhevmTypes";

export type FhevmInstanceConfig = {
  network: string | Eip1193Provider;
  aclContractAddress: string;
  kmsVerifierContractAddress?: string;
  inputVerifierContractAddress: string;
  publicKey?: string;
  publicParams?: string;
};

export type FhevmStatusType =
  | "idle"
  | "sdk-loading"
  | "sdk-loaded"
  | "sdk-initializing"
  | "sdk-initialized"
  | "creating"
  | "ready"
  | "error";

export type RelayerSDKType = {
  initSDK(options?: any): Promise<boolean>;
  createInstance(config: FhevmInstanceConfig): Promise<FhevmInstance>;
  SepoliaConfig: {
    aclContractAddress: string;
    kmsVerifierContractAddress: string;
    inputVerifierContractAddress: string;
  };
  __initialized__?: boolean;
};

export type FhevmWindowType = Window & {
  relayerSDK: RelayerSDKType;
};
import { RelayerSDKLoader, isFhevmWindowType } from "./loader";
import { SUPPORTED_CHAIN_IDS } from "./constants";

export class FhevmError extends Error {
  code: string;

  constructor(code: string, message?: string, options?: ErrorOptions) {
    super(message, options);
    this.code = code;
    this.name = "FhevmError";
  }
}

export class FhevmAbortError extends Error {
  constructor(message = "FHEVM operation was cancelled") {
    super(message);
    this.name = "FhevmAbortError";
  }
}

/**
 * 获取链 ID
 */
async function getChainId(providerOrUrl: Eip1193Provider | string): Promise<number> {
  if (typeof providerOrUrl === "string") {
    const provider = new JsonRpcProvider(providerOrUrl);
    const network = await provider.getNetwork();
    provider.destroy();
    return Number(network.chainId);
  }

  const chainIdHex = await providerOrUrl.request({ method: "eth_chainId" });
  return Number.parseInt(chainIdHex as string, 16);
}

/**
 * 获取 web3 客户端版本
 */
async function getWeb3Client(rpcUrl: string): Promise<string> {
  const rpc = new JsonRpcProvider(rpcUrl);
  try {
    const version = await rpc.send("web3_clientVersion", []);
    return version;
  } catch (e) {
    throw new FhevmError(
      "WEB3_CLIENTVERSION_ERROR",
      `The URL ${rpcUrl} is not a Web3 node or is not reachable.`,
      { cause: e }
    );
  } finally {
    rpc.destroy();
  }
}

/**
 * 尝试获取 FHEVM Hardhat 节点的 Relayer 元数据
 */
async function tryFetchFHEVMHardhatNodeRelayerMetadata(
  rpcUrl: string
): Promise<
  | {
      ACLAddress: `0x${string}`;
      InputVerifierAddress: `0x${string}`;
      KMSVerifierAddress: `0x${string}`;
    }
  | undefined
> {
  const version = await getWeb3Client(rpcUrl);

  if (typeof version !== "string" || !version.toLowerCase().includes("hardhat")) {
    return undefined;
  }

  try {
    const rpc = new JsonRpcProvider(rpcUrl);
    const metadata = await rpc.send("fhevm_relayer_metadata", []);
    rpc.destroy();

    if (!metadata || typeof metadata !== "object") {
      return undefined;
    }

    if (
      !(
        "ACLAddress" in metadata &&
        typeof metadata.ACLAddress === "string" &&
        metadata.ACLAddress.startsWith("0x")
      )
    ) {
      return undefined;
    }

    if (
      !(
        "InputVerifierAddress" in metadata &&
        typeof metadata.InputVerifierAddress === "string" &&
        metadata.InputVerifierAddress.startsWith("0x")
      )
    ) {
      return undefined;
    }

    if (
      !(
        "KMSVerifierAddress" in metadata &&
        typeof metadata.KMSVerifierAddress === "string" &&
        metadata.KMSVerifierAddress.startsWith("0x")
      )
    ) {
      return undefined;
    }

    return metadata as any;
  } catch {
    return undefined;
  }
}

/**
 * 解析提供者和链 ID
 */
async function resolve(
  providerOrUrl: Eip1193Provider | string,
  mockChains?: Record<number, string>
): Promise<
  | { isMock: true; chainId: number; rpcUrl: string }
  | { isMock: false; chainId: number; rpcUrl?: string }
> {
  const chainId = await getChainId(providerOrUrl);
  let rpcUrl = typeof providerOrUrl === "string" ? providerOrUrl : undefined;

  const _mockChains: Record<number, string> = {
    [SUPPORTED_CHAIN_IDS.LOCALHOST]: "http://localhost:8545",
    ...(mockChains ?? {}),
  };

  if (Object.hasOwn(_mockChains, chainId)) {
    if (!rpcUrl) {
      rpcUrl = _mockChains[chainId];
    }
    return { isMock: true, chainId, rpcUrl };
  }

  return { isMock: false, chainId, rpcUrl };
}

/**
 * 检查 FHEVM SDK 是否已初始化
 */
const isFhevmInitialized = (): boolean => {
  if (!isFhevmWindowType(window, console.log)) {
    return false;
  }
  return window.relayerSDK.__initialized__ === true;
};

/**
 * 加载 FHEVM SDK
 */
const fhevmLoadSDK = () => {
  const loader = new RelayerSDKLoader({ trace: console.log });
  return loader.load();
};

/**
 * 初始化 FHEVM SDK
 */
const fhevmInitSDK = async (options?: any) => {
  if (!isFhevmWindowType(window, console.log)) {
    throw new Error("window.relayerSDK is not available");
  }

  const result = await window.relayerSDK.initSDK(options);
  window.relayerSDK.__initialized__ = result;

  if (!result) {
    throw new Error("window.relayerSDK.initSDK failed.");
  }

  return true;
};

/**
 * 简单的公钥存储（使用 localStorage）
 */
const publicKeyStorage = {
  async get(aclAddress: string): Promise<{ publicKey: string; publicParams: string }> {
    const key = `fhevm.publicKey.${aclAddress}`;
    const stored = localStorage.getItem(key);

    if (stored) {
      try {
        return JSON.parse(stored);
      } catch {
        // 忽略解析错误
      }
    }

    // 返回空字符串，让 SDK 生成新的
    return { publicKey: "", publicParams: "" };
  },

  async set(aclAddress: string, publicKey: string, publicParams: string): Promise<void> {
    const key = `fhevm.publicKey.${aclAddress}`;
    localStorage.setItem(key, JSON.stringify({ publicKey, publicParams }));
  },
};

/**
 * 创建 FHEVM 实例
 * 这是核心函数，根据链 ID 自动选择 Mock 或 Real 模式
 */
export const createFhevmInstance = async (parameters: {
  provider: Eip1193Provider | string;
  mockChains?: Record<number, string>;
  signal: AbortSignal;
  onStatusChange?: (status: FhevmStatusType) => void;
}): Promise<FhevmInstance> => {
  const { signal, onStatusChange, provider: providerOrUrl, mockChains } = parameters;

  const throwIfAborted = () => {
    if (signal.aborted) throw new FhevmAbortError();
  };

  const notify = (status: FhevmStatusType) => {
    if (onStatusChange) onStatusChange(status);
  };

  // 解析链 ID 和模式
  const { isMock, rpcUrl, chainId } = await resolve(providerOrUrl, mockChains);

  if (isMock) {
    // Mock 模式：检查是否为 FHEVM Hardhat 节点
    const fhevmRelayerMetadata = await tryFetchFHEVMHardhatNodeRelayerMetadata(rpcUrl);

    if (fhevmRelayerMetadata) {
      notify("creating");

      // 动态导入 mock-utils（避免打包进生产环境）
      const fhevmMock = await import("./fhevmMock");
      const mockInstance = await fhevmMock.fhevmMockCreateInstance({
        rpcUrl,
        chainId,
        metadata: fhevmRelayerMetadata,
      });

      throwIfAborted();

      return mockInstance;
    }
  }

  throwIfAborted();

  // Real 模式：加载并初始化 Relayer SDK
  if (!isFhevmWindowType(window, console.log)) {
    notify("sdk-loading");
    await fhevmLoadSDK();
    throwIfAborted();
    notify("sdk-loaded");
  }

  if (!isFhevmInitialized()) {
    notify("sdk-initializing");
    await fhevmInitSDK();
    throwIfAborted();
    notify("sdk-initialized");
  }

  const relayerSDK = (window as unknown as FhevmWindowType).relayerSDK;

  const aclAddress = relayerSDK.SepoliaConfig.aclContractAddress;
  if (!isAddress(aclAddress)) {
    throw new Error(`Invalid ACL address: ${aclAddress}`);
  }

  const pub = await publicKeyStorage.get(aclAddress);
  throwIfAborted();

  const config: FhevmInstanceConfig = {
    ...relayerSDK.SepoliaConfig,
    network: providerOrUrl,
    publicKey: pub.publicKey,
    publicParams: pub.publicParams,
  };

  notify("creating");

  const instance = await relayerSDK.createInstance(config);

  // 保存公钥
  await publicKeyStorage.set(
    aclAddress,
    instance.getPublicKey(),
    instance.getPublicParams(2048)
  );

  throwIfAborted();

  return instance;
};

