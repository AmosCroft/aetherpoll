/**
 * FHEVM Hook
 * 管理 FHEVM 实例的创建和状态
 */

"use client";

import { useEffect, useState } from "react";
import { createFhevmInstance } from "../fhevm/fhevm";
import type { FhevmInstance } from "../fhevm/fhevmTypes";
import type { FhevmStatusType } from "../fhevm/fhevm";
import type { Eip1193Provider } from "ethers";

export interface UseFhevmReturn {
  instance: FhevmInstance | null;
  status: FhevmStatusType;
  error: string | null;
  isReady: boolean;
  recreate: () => void;
}

export function useFhevm(
  provider: Eip1193Provider | null,
  enabled: boolean = true
): UseFhevmReturn {
  const [instance, setInstance] = useState<FhevmInstance | null>(null);
  const [status, setStatus] = useState<FhevmStatusType>("idle");
  const [error, setError] = useState<string | null>(null);
  const [recreateFlag, setRecreateFlag] = useState(0);

  useEffect(() => {
    if (!enabled || !provider) {
      setStatus("idle");
      setInstance(null);
      return;
    }

    let aborted = false;
    const abortController = new AbortController();

    async function createInstance() {
      try {
        setError(null);
        setStatus("sdk-loading");

        const fhevmInstance = await createFhevmInstance({
          provider: provider!,
          signal: abortController.signal,
          onStatusChange: (s) => {
            if (!aborted) setStatus(s);
          },
        });

        if (!aborted) {
          setInstance(fhevmInstance);
          setStatus("ready");
        }
      } catch (err: any) {
        if (!aborted) {
          console.error("[useFhevm] Failed to create instance:", err);
          setError(err.message || "Failed to create FHEVM instance");
          setStatus("error");
        }
      }
    }

    createInstance();

    return () => {
      aborted = true;
      abortController.abort();
    };
  }, [provider, enabled, recreateFlag]);

  const recreate = () => {
    setRecreateFlag((prev) => prev + 1);
  };

  return {
    instance,
    status,
    error,
    isReady: status === "ready" && instance !== null,
    recreate,
  };
}

