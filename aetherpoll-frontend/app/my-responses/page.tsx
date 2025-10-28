/**
 * 我的参与页面
 */

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useWallet } from "../../hooks/useWallet";
import { useFhevm } from "../../hooks/useFhevm";
import { useAetherPoll } from "../../hooks/useAetherPoll";
import type { SurveyInfo } from "../../hooks/useAetherPoll";

export default function MyResponsesPage() {
  const router = useRouter();
  const { account, chainId, isConnected, provider } = useWallet();
  const { instance: fhevmInstance } = useFhevm(provider, isConnected);
  const { getSurvey, hasResponded, isContractReady } = useAetherPoll(
    fhevmInstance,
    account,
    chainId
  );

  const [myResponses, setMyResponses] = useState<Array<{ id: number; info: SurveyInfo }>>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!isContractReady || !account) {
      return;
    }

    const loadMyResponses = async () => {
      setIsLoading(true);
      try {
        const responses = [];
        // 遍历前 50 个问卷，过滤出当前用户参与过的
        for (let i = 0; i < 50; i++) {
          const info = await getSurvey(i);
          if (!info || info.creator === "0x0000000000000000000000000000000000000000") {
            break;
          }
          // 检查当前用户是否参与过
          const responded = await hasResponded(i);
          if (responded) {
            responses.push({ id: i, info });
          }
        }
        setMyResponses(responses);
      } catch (error) {
        console.error("Failed to load my responses:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadMyResponses();
  }, [getSurvey, hasResponded, isContractReady, account]);

  const formatDate = (timestamp: bigint) => {
    return new Date(Number(timestamp) * 1000).toLocaleDateString();
  };

  const isActive = (endTime: bigint) => {
    return Date.now() / 1000 < Number(endTime);
  };

  if (!isConnected) {
    return (
      <main className="max-w-7xl mx-auto px-4 py-12">
        <h1 className="text-4xl font-bold mb-8">My Responses</h1>
        <div className="glass rounded-lg p-12 text-center">
          <p className="text-xl opacity-60 mb-4">
            Please connect your wallet to view your participation history
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-4 py-12">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-bold">My Responses</h1>
        <button
          onClick={() => router.push("/browse")}
          className="px-6 py-2 rounded-lg bg-primary hover:bg-primary/90 transition-colors"
        >
          Browse Surveys
        </button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
        </div>
      ) : myResponses.length === 0 ? (
        <div className="glass rounded-lg p-12 text-center">
          <p className="text-xl opacity-60 mb-4">
            You haven't participated in any surveys yet
          </p>
          <button
            onClick={() => router.push("/browse")}
            className="px-6 py-2 rounded-lg bg-primary hover:bg-primary/90 transition-colors"
          >
            Browse Available Surveys
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {myResponses.map(({ id, info }) => (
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
                    Ended/Ends {formatDate(info.endTime)}
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-white/10">
                  <div className="flex items-center justify-center text-sm text-green-400">
                    <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/>
                    </svg>
                    Participated
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}

