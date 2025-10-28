/**
 * FHEVM Mock 实例创建
 * 仅用于本地开发（chainId=31337）
 * 参考 frontend/fhevm/internal/mock/fhevmMock.ts
 */

import { JsonRpcProvider } from "ethers";
import type { FhevmInstance } from "./fhevmTypes";

/**
 * 创建 Mock FHEVM 实例
 * 使用 @fhevm/mock-utils 包
 */
export async function fhevmMockCreateInstance(params: {
  rpcUrl: string;
  chainId: number;
  metadata: {
    ACLAddress: `0x${string}`;
    InputVerifierAddress: `0x${string}`;
    KMSVerifierAddress: `0x${string}`;
  };
}): Promise<FhevmInstance> {
  const { MockFhevmInstance } = await import("@fhevm/mock-utils");

  const provider = new JsonRpcProvider(params.rpcUrl);
  const instance = await MockFhevmInstance.create(provider, provider, {
    aclContractAddress: params.metadata.ACLAddress,
    chainId: params.chainId,
    gatewayChainId: 55815,
    inputVerifierContractAddress: params.metadata.InputVerifierAddress,
    kmsContractAddress: params.metadata.KMSVerifierAddress,
    verifyingContractAddressDecryption:
      "0x5ffdaAB0373E62E2ea2944776209aEf29E631A64",
    verifyingContractAddressInputVerification:
      "0x812b06e1CDCE800494b79fFE4f925A504a9A9810",
  });

  return instance as unknown as FhevmInstance;
}

