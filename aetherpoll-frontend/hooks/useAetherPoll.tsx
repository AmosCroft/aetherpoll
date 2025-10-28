/**
 * AetherPoll 合约交互 Hook
 * 封装所有与智能合约的交互逻辑
 */

"use client";

import { useEffect, useState, useCallback } from "react";
import { Contract, BrowserProvider } from "ethers";
import type { FhevmInstance } from "../fhevm/fhevmTypes";
import { AetherPollABI } from "../abi/AetherPollABI";
import { AetherPollAddresses } from "../abi/AetherPollAddresses";

export interface QuestionInput {
  questionText: string;
  qType: number; // 0: Single, 1: Multiple, 2: Rating
  optionCount: number;
  options: string[];
}

export interface SurveyInfo {
  creator: string;
  title: string;
  description: string;
  endTime: bigint;
  publicResults: boolean;
  responseCount: bigint;
  finalized: boolean;
  questionCount: bigint;
}

export interface QuestionInfo {
  questionText: string;
  qType: number;
  optionCount: number;
  options: string[];
}

export function useAetherPoll(
  fhevmInstance: FhevmInstance | null,
  account: string | null,
  chainId: number | null
) {
  const [contract, setContract] = useState<Contract | null>(null);
  const [isContractReady, setIsContractReady] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [signer, setSigner] = useState<any>(null);

  // 初始化合约实例（支持只读模式和签名模式）
  useEffect(() => {
    let mounted = true;

    const initContract = async () => {
      try {
        if (typeof window === "undefined" || !window.ethereum) {
          console.warn("[useAetherPoll] No wallet provider available");
          return;
        }

        const provider = new BrowserProvider(window.ethereum);
        
        // 获取当前链 ID
        let currentChainId: number;
        if (chainId) {
          currentChainId = chainId;
        } else {
          // 如果没有连接钱包，尝试从 provider 获取网络
          try {
            const network = await provider.getNetwork();
            currentChainId = Number(network.chainId);
            console.log("[useAetherPoll] Detected network chainId:", currentChainId);
          } catch (err) {
            console.error("[useAetherPoll] Failed to get network, defaulting to 31337:", err);
            currentChainId = 31337; // 默认使用本地网络
          }
        }

        const chainIdStr = currentChainId.toString() as keyof typeof AetherPollAddresses;
        const contractAddress = AetherPollAddresses[chainIdStr]?.address;

        console.log("[useAetherPoll] Looking up contract for chainId:", currentChainId, "address:", contractAddress);

        if (!contractAddress || contractAddress === "0x0000000000000000000000000000000000000000") {
          console.warn("[useAetherPoll] Contract not deployed on chain", currentChainId);
          setContract(null);
          return;
        }

        // 如果有账户，使用 signer（可写）；否则使用 provider（只读）
        let contractInstance;
        if (account) {
          const signerInstance = await provider.getSigner();
          setSigner(signerInstance);
          contractInstance = new Contract(
            contractAddress,
            AetherPollABI.abi,
            signerInstance
          );
        } else {
          setSigner(null);
          contractInstance = new Contract(
            contractAddress,
            AetherPollABI.abi,
            provider
          );
        }

        if (!mounted) return;

        console.log("[useAetherPoll] Contract initialized:", {
          address: contractAddress,
          chainId: currentChainId,
          hasAccount: !!account,
          mode: account ? "signer (writable)" : "provider (read-only)"
        });
        setContract(contractInstance);
        setIsContractReady(true);
      } catch (err: any) {
        console.error("[useAetherPoll] Failed to initialize contract:", err);
        setError(err.message);
        if (mounted) {
          setContract(null);
          setIsContractReady(false);
        }
      }
    };

    // 重置状态
    setIsContractReady(false);
    initContract();

    return () => {
      mounted = false;
    };
  }, [account, chainId]);

  /**
   * 创建问卷
   */
  const createSurvey = useCallback(
    async (
      title: string,
      description: string,
      endTime: number,
      publicResults: boolean,
      questions: QuestionInput[]
    ) => {
      if (!contract) throw new Error("Contract not initialized");

      setIsLoading(true);
      setError(null);

      try {
        const tx = await contract.createSurvey(
          title,
          description,
          endTime,
          publicResults,
          questions
        );

        const receipt = await tx.wait();
        
        // 从事件中提取 surveyId
        const event = receipt.logs.find((log: any) => {
          try {
            const parsed = contract.interface.parseLog(log);
            return parsed?.name === "SurveyCreated";
          } catch {
            return false;
          }
        });

        let surveyId = 0;
        if (event) {
          const parsed = contract.interface.parseLog(event);
          surveyId = Number(parsed?.args[0] || 0);
        }

        return { success: true, surveyId, txHash: receipt.hash };
      } catch (err: any) {
        console.error("[useAetherPoll] createSurvey failed:", err);
        setError(err.message || "Failed to create survey");
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [contract]
  );

  /**
   * 提交加密答案
   */
  const submitResponse = useCallback(
    async (surveyId: number, answers: number[]) => {
      if (!contract) throw new Error("Contract not initialized");
      if (!fhevmInstance) throw new Error("FHEVM instance not ready");
      if (!account) throw new Error("No account connected");

      setIsLoading(true);
      setError(null);

      try {
        // 创建加密输入
        const input = fhevmInstance.createEncryptedInput(
          await contract.getAddress(),
          account
        );

        // 添加所有答案
        for (const answer of answers) {
          input.add8(answer);
        }

        // 加密
        const encryptedInput = await input.encrypt();

        // 提交到合约
        const tx = await contract.submitResponse(
          surveyId,
          encryptedInput.handles,
          encryptedInput.inputProof
        );

        const receipt = await tx.wait();

        return { success: true, txHash: receipt.hash };
      } catch (err: any) {
        console.error("[useAetherPoll] submitResponse failed:", err);
        setError(err.message || "Failed to submit response");
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [contract, fhevmInstance, account]
  );

  /**
   * 获取问卷信息
   */
  const getSurvey = useCallback(
    async (surveyId: number): Promise<SurveyInfo | null> => {
      if (!contract) {
        console.warn("[useAetherPoll] getSurvey: contract not initialized");
        return null;
      }

      try {
        const survey = await contract.getSurvey(surveyId);
        return {
          creator: survey[0],
          title: survey[1],
          description: survey[2],
          endTime: survey[3],
          publicResults: survey[4],
          responseCount: survey[5],
          finalized: survey[6],
          questionCount: survey[7],
        };
      } catch (err: any) {
        console.error(`[useAetherPoll] getSurvey(${surveyId}) failed:`, err);
        return null;
      }
    },
    [contract]
  );

  /**
   * 获取问题信息
   */
  const getQuestion = useCallback(
    async (surveyId: number, questionIndex: number): Promise<QuestionInfo | null> => {
      if (!contract) return null;

      try {
        const question = await contract.getQuestion(surveyId, questionIndex);
        console.log(`[useAetherPoll] getQuestion(${surveyId}, ${questionIndex}):`, {
          text: question[0],
          type: question[1],
          optionCount: question[2],
          options: question[3],
          optionsLength: question[3]?.length
        });
        return {
          questionText: question[0],
          qType: Number(question[1]),
          optionCount: Number(question[2]),
          options: Array.from(question[3]),
        };
      } catch (err: any) {
        console.error("[useAetherPoll] getQuestion failed:", err);
        return null;
      }
    },
    [contract]
  );

  /**
   * 检查用户是否已参与
   */
  const hasResponded = useCallback(
    async (surveyId: number, userAddress?: string): Promise<boolean> => {
      if (!contract) return false;
      const addr = userAddress || account;
      if (!addr) return false;

      try {
        return await contract.hasResponded(surveyId, addr);
      } catch (err: any) {
        console.error("[useAetherPoll] hasResponded failed:", err);
        return false;
      }
    },
    [contract, account]
  );

  /**
   * 提前结束问卷
   */
  const endSurveyEarly = useCallback(
    async (surveyId: number) => {
      if (!contract) throw new Error("Contract not initialized");
      if (!account) throw new Error("No account connected");

      setIsLoading(true);
      setError(null);

      try {
        const tx = await contract.endSurveyEarly(surveyId);
        const receipt = await tx.wait();

        return { success: true, txHash: receipt.hash };
      } catch (err: any) {
        console.error("[useAetherPoll] endSurveyEarly failed:", err);
        setError(err.message || "Failed to end survey early");
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [contract, account]
  );

  /**
   * 最终化问卷统计
   */
  const finalizeSurvey = useCallback(
    async (surveyId: number) => {
      if (!contract) throw new Error("Contract not initialized");

      setIsLoading(true);
      setError(null);

      try {
        const tx = await contract.finalizeSurvey(surveyId);
        const receipt = await tx.wait();

        return { success: true, txHash: receipt.hash };
      } catch (err: any) {
        console.error("[useAetherPoll] finalizeSurvey failed:", err);
        setError(err.message || "Failed to finalize survey");
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [contract]
  );

  /**
   * 授权查看单个问题的结果
   */
  const allowResultAccess = useCallback(
    async (surveyId: number, questionIndex: number) => {
      if (!contract) throw new Error("Contract not initialized");

      setIsLoading(true);
      setError(null);

      try {
        const tx = await contract.allowResultAccess(surveyId, questionIndex);
        const receipt = await tx.wait();

        return { success: true, txHash: receipt.hash };
      } catch (err: any) {
        console.error("[useAetherPoll] allowResultAccess failed:", err);
        setError(err.message || "Failed to allow result access");
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [contract]
  );

  /**
   * 一次性授权所有问题的结果（批量授权，仅需一次交易）
   */
  const allowAllResultAccess = useCallback(
    async (surveyId: number) => {
      if (!contract) throw new Error("Contract not initialized");
      if (!account) throw new Error("No account connected");

      setIsLoading(true);
      setError(null);

      try {
        const tx = await contract.allowAllResultAccess(surveyId);
        const receipt = await tx.wait();

        return { success: true, txHash: receipt.hash };
      } catch (err: any) {
        console.error("[useAetherPoll] allowAllResultAccess failed:", err);
        setError(err.message || "Failed to allow all result access");
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [contract, account]
  );

  /**
   * 解密统计结果（使用 userDecrypt 带签名）
   */
  const decryptResults = useCallback(
    async (surveyId: number, questionIndex: number, optionCount: number): Promise<number[]> => {
      if (!contract) throw new Error("Contract not initialized");
      if (!fhevmInstance) throw new Error("FHEVM instance not ready");
      if (!account) throw new Error("No account connected");

      setIsLoading(true);
      setError(null);

      try {
        const results: number[] = [];
        const contractAddress = await contract.getAddress();
        const handlesData: Array<{ handle: string; contractAddress: string }> = [];

        // 收集所有句柄
        for (let i = 0; i < optionCount; i++) {
          const encryptedCount = await contract.getEncryptedResult(
            surveyId,
            questionIndex,
            i
          );
          handlesData.push({
            handle: encryptedCount.toString(),
            contractAddress: contractAddress,
          });
        }

        console.log("[useAetherPoll] Decrypting handles:", handlesData);

        // 获取或创建解密签名
        const { FhevmDecryptionSignature } = await import("../fhevm/FhevmDecryptionSignature");
        const { GenericStringStorage } = await import("../fhevm/GenericStringStorage");
        
        const storage = new GenericStringStorage("fhevm.decryptionSignature");
        const sig = await FhevmDecryptionSignature.loadOrSign(
          fhevmInstance,
          [contractAddress as `0x${string}`],
          signer,
          storage
        );

        if (!sig) {
          throw new Error("Failed to create decryption signature");
        }

        // 使用 userDecrypt
        const mockInstance = fhevmInstance as any;
        if (typeof mockInstance.userDecrypt === 'function') {
          const decryptedResults = await mockInstance.userDecrypt(
            handlesData,
            sig.privateKey,
            sig.publicKey,
            sig.signature,
            sig.contractAddresses,
            sig.userAddress,
            sig.startTimestamp,
            sig.durationDays
          );
          console.log("[useAetherPoll] Decrypted results:", decryptedResults);

          for (const handleData of handlesData) {
            const value = decryptedResults[handleData.handle];
            results.push(Number(value || 0));
          }
        } else {
          throw new Error("userDecrypt method not available");
        }

        return results;
      } catch (err: any) {
        console.error("[useAetherPoll] decryptResults failed:", err);
        setError(err.message || "Failed to decrypt results");
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [contract, fhevmInstance, account, signer]
  );

  return {
    contract,
    isContractReady,
    isLoading,
    error,
    createSurvey,
    submitResponse,
    getSurvey,
    getQuestion,
    hasResponded,
    endSurveyEarly,
    finalizeSurvey,
    allowResultAccess,
    allowAllResultAccess,
    decryptResults,
  };
}

