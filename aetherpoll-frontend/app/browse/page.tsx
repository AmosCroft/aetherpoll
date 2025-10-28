/**
 * 浏览问卷列表页面
 */

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useWallet } from "../../hooks/useWallet";
import { useFhevm } from "../../hooks/useFhevm";
import { useAetherPoll } from "../../hooks/useAetherPoll";
import type { SurveyInfo } from "../../hooks/useAetherPoll";

export default function BrowsePage() {
  const { account, chainId, isConnected, provider } = useWallet();
  const { instance: fhevmInstance } = useFhevm(provider, isConnected);
  const { getSurvey, isContractReady } = useAetherPoll(fhevmInstance, account, chainId);

  const [surveys, setSurveys] = useState<Array<{ id: number; info: SurveyInfo }>>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // 等待合约就绪后再加载问卷列表
    if (!isContractReady) {
      console.log("[BrowsePage] Waiting for contract to initialize...");
      return;
    }

    const loadSurveys = async () => {
      setIsLoading(true);
      try {
        // 尝试加载前 20 个问卷
        const loadedSurveys = [];
        for (let i = 0; i < 20; i++) {
          const info = await getSurvey(i);
          if (info && info.creator !== "0x0000000000000000000000000000000000000000") {
            loadedSurveys.push({ id: i, info });
          } else {
            break;
          }
        }
        setSurveys(loadedSurveys);
      } catch (error) {
        console.error("Failed to load surveys:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadSurveys();
  }, [getSurvey, isContractReady]);

  const formatDate = (timestamp: bigint) => {
    return new Date(Number(timestamp) * 1000).toLocaleDateString();
  };

  const isActive = (endTime: bigint) => {
    return Date.now() / 1000 < Number(endTime);
  };

  return (
    <main className="max-w-7xl mx-auto px-4 py-12">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Browse Surveys</h1>
        <p className="text-lg opacity-80">
          Explore active and completed surveys on the blockchain
        </p>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
        </div>
      ) : surveys.length === 0 ? (
        <div className="text-center py-12 glass rounded-lg">
          <p className="text-xl opacity-60 mb-4">No surveys found</p>
          <Link
            href="/create"
            className="inline-block px-6 py-3 bg-primary hover:bg-primary/90 rounded-lg transition-colors"
          >
            Create the first survey
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {surveys.map(({ id, info }) => (
            <Link
              key={id}
              href={`/survey/${id}`}
              className="glass rounded-lg p-6 hover:scale-105 transition-all duration-200 cursor-pointer"
            >
              <div className="flex justify-between items-start mb-3">
                <h3 className="text-xl font-semibold line-clamp-2">{info.title}</h3>
                <span
                  className={`text-xs px-2 py-1 rounded-full ${
                    isActive(info.endTime)
                      ? "bg-green-500/20 text-green-400"
                      : "bg-gray-500/20 text-gray-400"
                  }`}
                >
                  {isActive(info.endTime) ? "Active" : "Ended"}
                </span>
              </div>

              <p className="text-sm opacity-80 line-clamp-3 mb-4">{info.description}</p>

              <div className="flex justify-between items-center text-sm opacity-60">
                <span>{Number(info.responseCount)} responses</span>
                <span>Ends {formatDate(info.endTime)}</span>
              </div>

              <div className="mt-4 pt-4 border-t border-white/10 text-xs opacity-60">
                {Number(info.questionCount)} questions
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}

