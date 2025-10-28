/**
 * 我的问卷页面
 */

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useWallet } from "../../hooks/useWallet";
import { useFhevm } from "../../hooks/useFhevm";
import { useAetherPoll } from "../../hooks/useAetherPoll";
import type { SurveyInfo } from "../../hooks/useAetherPoll";

export default function MySurveysPage() {
  const router = useRouter();
  const { account, chainId, isConnected, provider } = useWallet();
  const { instance: fhevmInstance } = useFhevm(provider, isConnected);
  const { getSurvey, isContractReady } = useAetherPoll(fhevmInstance, account, chainId);

  const [mySurveys, setMySurveys] = useState<Array<{ id: number; info: SurveyInfo }>>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!isContractReady || !account) {
      return;
    }

    const loadMySurveys = async () => {
      setIsLoading(true);
      try {
        const surveys = [];
        // 遍历前 50 个问卷，过滤出当前用户创建的
        for (let i = 0; i < 50; i++) {
          const info = await getSurvey(i);
          if (!info || info.creator === "0x0000000000000000000000000000000000000000") {
            break;
          }
          // 检查是否是当前用户创建的
          if (info.creator.toLowerCase() === account.toLowerCase()) {
            surveys.push({ id: i, info });
          }
        }
        setMySurveys(surveys);
      } catch (error) {
        console.error("Failed to load my surveys:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadMySurveys();
  }, [getSurvey, isContractReady, account]);

  const formatDate = (timestamp: bigint) => {
    return new Date(Number(timestamp) * 1000).toLocaleDateString();
  };

  const isActive = (endTime: bigint) => {
    return Date.now() / 1000 < Number(endTime);
  };

  if (!isConnected) {
    return (
      <main className="max-w-7xl mx-auto px-4 py-12">
        <h1 className="text-4xl font-bold mb-8">My Surveys</h1>
        <div className="glass rounded-lg p-12 text-center">
          <p className="text-xl opacity-60 mb-4">
            Please connect your wallet to view your surveys
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-4 py-12">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-bold">My Surveys</h1>
        <button
          onClick={() => router.push("/create")}
          className="px-6 py-2 rounded-lg bg-primary hover:bg-primary/90 transition-colors"
        >
          Create New Survey
        </button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
        </div>
      ) : mySurveys.length === 0 ? (
        <div className="glass rounded-lg p-12 text-center">
          <p className="text-xl opacity-60 mb-4">
            You haven't created any surveys yet
          </p>
          <button
            onClick={() => router.push("/create")}
            className="px-6 py-2 rounded-lg bg-primary hover:bg-primary/90 transition-colors"
          >
            Create Your First Survey
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {mySurveys.map(({ id, info }) => (
            <Link key={id} href={`/survey/${id}`}>
              <div className="glass rounded-lg p-6 hover:scale-105 transition-transform cursor-pointer">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="font-bold text-lg line-clamp-2">{info.title}</h3>
                  <span
                    className={`text-xs px-2 py-1 rounded-full shrink-0 ml-2 ${
                      isActive(info.endTime)
                        ? "bg-green-500/20 text-green-400"
                        : "bg-gray-500/20 text-gray-400"
                    }`}
                  >
                    {isActive(info.endTime) ? "Active" : "Ended"}
                  </span>
                </div>
                
                <p className="text-sm opacity-60 mb-4 line-clamp-2">
                  {info.description}
                </p>
                
                <div className="space-y-2 text-sm opacity-60">
                  <div className="flex justify-between">
                    <span>{Number(info.responseCount)} responses</span>
                    <span>{Number(info.questionCount)} questions</span>
                  </div>
                  <div className="text-xs">
                    Ends {formatDate(info.endTime)}
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-white/10">
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      router.push(`/survey/${id}/results`);
                    }}
                    className="w-full px-4 py-2 rounded-lg bg-primary/20 hover:bg-primary/30 transition-colors text-sm"
                  >
                    View Results
                  </button>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}

