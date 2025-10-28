/**
 * 查看结果页面
 */

"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useWallet } from "../../../../hooks/useWallet";
import { useFhevm } from "../../../../hooks/useFhevm";
import { useAetherPoll } from "../../../../hooks/useAetherPoll";
import type { SurveyInfo, QuestionInfo } from "../../../../hooks/useAetherPoll";

interface DecryptedResult {
  questionIndex: number;
  optionCounts: number[];
}

export default function ResultsPage() {
  const params = useParams();
  const router = useRouter();
  const surveyId = parseInt(params.id as string);

  const { account, chainId, isConnected, provider } = useWallet();
  const { instance: fhevmInstance } = useFhevm(provider, isConnected);
  const {
    getSurvey,
    getQuestion,
    endSurveyEarly,
    finalizeSurvey,
    allowResultAccess,
    allowAllResultAccess,
    decryptResults,
    isContractReady,
    isLoading,
  } = useAetherPoll(fhevmInstance, account, chainId);

  const [survey, setSurvey] = useState<SurveyInfo | null>(null);
  const [questions, setQuestions] = useState<QuestionInfo[]>([]);
  const [decryptedResults, setDecryptedResults] = useState<DecryptedResult[]>([]);
  const [isEndingEarly, setIsEndingEarly] = useState(false);
  const [isFinalizing, setIsFinalizing] = useState(false);
  const [isAllowingAccess, setIsAllowingAccess] = useState(false);
  const [isDecrypting, setIsDecrypting] = useState(false);

  // 加载问卷信息
  useEffect(() => {
    if (!isContractReady) return;

    const loadSurvey = async () => {
      const info = await getSurvey(surveyId);
      if (!info || info.creator === "0x0000000000000000000000000000000000000000") {
        alert("Survey not found");
        router.push("/browse");
        return;
      }

      setSurvey(info);

      const qs = [];
      for (let i = 0; i < Number(info.questionCount); i++) {
        const q = await getQuestion(surveyId, i);
        if (q) qs.push(q);
      }
      setQuestions(qs);
    };

    loadSurvey();
  }, [surveyId, getSurvey, getQuestion, isContractReady, router]);

  // 提前结束问卷
  const handleEndEarly = async () => {
    if (!survey) return;

    if (!confirm("Are you sure you want to end this survey early? This action cannot be undone.")) {
      return;
    }

    setIsEndingEarly(true);
    try {
      const result = await endSurveyEarly(surveyId);
      if (result.success) {
        alert("Survey ended early successfully! You can now finalize it.");
        // 重新加载问卷信息
        const info = await getSurvey(surveyId);
        if (info) setSurvey(info);
      }
    } catch (error: any) {
      alert(`Failed to end survey early: ${error.message}`);
    } finally {
      setIsEndingEarly(false);
    }
  };

  // 最终化问卷
  const handleFinalize = async () => {
    if (!survey) return;

    setIsFinalizing(true);
    try {
      const result = await finalizeSurvey(surveyId);
      if (result.success) {
        alert("Survey finalized successfully! Now you can decrypt results.");
        // 重新加载问卷信息
        const info = await getSurvey(surveyId);
        if (info) setSurvey(info);
      }
    } catch (error: any) {
      alert(`Failed to finalize: ${error.message}`);
    } finally {
      setIsFinalizing(false);
    }
  };

  // 授权访问单个问题的结果
  const handleAllowAccess = async (questionIndex: number) => {
    setIsAllowingAccess(true);
    try {
      const result = await allowResultAccess(surveyId, questionIndex);
      if (result.success) {
        alert(`Access granted for question ${questionIndex + 1}. You can now decrypt.`);
      }
    } catch (error: any) {
      alert(`Failed to allow access: ${error.message}`);
    } finally {
      setIsAllowingAccess(false);
    }
  };

  // 一次性授权所有问题的结果（推荐！仅需一次交易）
  const handleAllowAllAccess = async () => {
    if (!survey) return;

    setIsAllowingAccess(true);
    try {
      const result = await allowAllResultAccess(surveyId);
      if (result.success) {
        alert(`Access granted for ALL questions! You can now decrypt all results with one signature.`);
      }
    } catch (error: any) {
      alert(`Failed to grant access: ${error.message}`);
    } finally {
      setIsAllowingAccess(false);
    }
  };

  // 解密所有结果
  const handleDecryptAll = async () => {
    if (!survey || !fhevmInstance || !account) return;

    setIsDecrypting(true);
    try {
      const results: DecryptedResult[] = [];
      
      for (let qIdx = 0; qIdx < questions.length; qIdx++) {
        const question = questions[qIdx];
        console.log(`Decrypting question ${qIdx}...`);
        
        const optionCounts = await decryptResults(
          surveyId,
          qIdx,
          Number(question.optionCount)
        );
        
        results.push({
          questionIndex: qIdx,
          optionCounts,
        });
      }
      
      console.log("All results decrypted:", results);
      setDecryptedResults(results);
      alert("All results decrypted successfully!");
    } catch (error: any) {
      console.error("Decryption error:", error);
      alert(`Failed to decrypt results: ${error.message}`);
    } finally {
      setIsDecrypting(false);
    }
  };

  if (!isConnected) {
    return (
      <main className="max-w-7xl mx-auto px-4 py-12">
        <h1 className="text-4xl font-bold mb-8">Survey Results</h1>
        <div className="glass rounded-lg p-12 text-center">
          <p className="text-xl opacity-60 mb-4">
            Please connect your wallet to view results
          </p>
        </div>
      </main>
    );
  }

  if (!survey) {
    return (
      <main className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
        </div>
      </main>
    );
  }

  const isCreator = survey.creator.toLowerCase() === account?.toLowerCase();
  const hasEnded = Date.now() / 1000 >= Number(survey.endTime);

  return (
    <main className="max-w-7xl mx-auto px-4 py-12">
      {/* Header */}
      <div className="mb-8">
        <button
          onClick={() => router.back()}
          className="mb-4 text-sm opacity-60 hover:opacity-100 transition-opacity"
        >
          ← Back
        </button>
        <h1 className="text-4xl font-bold mb-2">Survey Results</h1>
        <p className="text-lg opacity-80">{survey.title}</p>
      </div>

      {/* Survey Info */}
      <div className="glass rounded-lg p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-2xl font-bold">{Number(survey.responseCount)}</div>
            <div className="text-sm opacity-60">Total Responses</div>
          </div>
          <div>
            <div className="text-2xl font-bold">{Number(survey.questionCount)}</div>
            <div className="text-sm opacity-60">Questions</div>
          </div>
          <div>
            <div
              className={`text-2xl font-bold ${
                survey.finalized ? "text-green-400" : "text-yellow-400"
              }`}
            >
              {survey.finalized ? "Finalized" : "Active"}
            </div>
            <div className="text-sm opacity-60">Status</div>
          </div>
        </div>
      </div>

      {/* Creator Controls */}
      {isCreator && (
        <div className="glass rounded-lg p-6 mb-6">
          <h2 className="text-xl font-bold mb-4">Creator Controls</h2>
          
          <div className="space-y-4">
            {/* Step 0: End Early (optional) */}
            {!survey.finalized && !hasEnded && (
              <div className="p-4 bg-orange-500/10 border border-orange-500/20 rounded-lg">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-orange-500/20 flex items-center justify-center text-orange-400 font-bold">
                    0
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold mb-2">End Survey Early (Optional)</h3>
                    <p className="text-sm opacity-60 mb-3">
                      Survey is scheduled to end on {new Date(Number(survey.endTime) * 1000).toLocaleString()}.
                      You can end it early if you want to close responses now.
                    </p>
                    <button
                      onClick={handleEndEarly}
                      disabled={isEndingEarly || isLoading}
                      className="px-4 py-2 rounded-lg bg-orange-500 hover:bg-orange-600 disabled:bg-gray-500 disabled:cursor-not-allowed transition-colors"
                    >
                      {isEndingEarly ? "Ending..." : "End Survey Early"}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Step 1: Finalize */}
            {!survey.finalized && (
              <div className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-yellow-500/20 flex items-center justify-center text-yellow-400 font-bold">
                    1
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold mb-2">Finalize Survey</h3>
                    <p className="text-sm opacity-60 mb-3">
                      {hasEnded
                        ? "Survey has ended. Click to compute encrypted statistics."
                        : `Survey ends on ${new Date(Number(survey.endTime) * 1000).toLocaleString()}. You can finalize after it ends.`}
                    </p>
                    <button
                      onClick={handleFinalize}
                      disabled={!hasEnded || isFinalizing || isLoading}
                      className="px-4 py-2 rounded-lg bg-yellow-500 hover:bg-yellow-600 disabled:bg-gray-500 disabled:cursor-not-allowed transition-colors"
                    >
                      {isFinalizing ? "Finalizing..." : "Finalize Survey"}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Grant Access */}
            {survey.finalized && (
              <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400 font-bold">
                    2
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold mb-2">Grant Access to Results</h3>
                    <p className="text-sm opacity-60 mb-3">
                      Allow yourself to decrypt results. Choose one:
                    </p>
                    
                    {/* 推荐：一键授权所有问题 */}
                    <div className="mb-4 p-3 bg-green-500/10 border border-green-500/30 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-green-400 font-bold">✨ Recommended</span>
                      </div>
                      <button
                        onClick={handleAllowAllAccess}
                        disabled={isAllowingAccess || isLoading}
                        className="w-full px-6 py-3 rounded-lg bg-gradient-to-r from-blue-500 to-green-500 hover:from-blue-600 hover:to-green-600 disabled:from-gray-500 disabled:to-gray-600 disabled:cursor-not-allowed transition-all font-semibold text-white shadow-lg"
                      >
                        {isAllowingAccess ? "Granting Access..." : "🚀 Grant Access to ALL Questions (1 Transaction)"}
                      </button>
                      <p className="text-xs opacity-60 mt-2">
                        This will grant access to all {questions.length} questions with just ONE transaction! 
                        Save time and gas fees.
                      </p>
                    </div>

                    {/* 或者：逐个授权 */}
                    <details className="mt-4">
                      <summary className="cursor-pointer text-sm opacity-70 hover:opacity-100">
                        Or grant access individually (requires {questions.length} transactions)
                      </summary>
                      <div className="space-y-2 mt-3">
                        {questions.map((q, i) => (
                          <button
                            key={i}
                            onClick={() => handleAllowAccess(i)}
                            disabled={isAllowingAccess || isLoading}
                            className="w-full px-4 py-2 rounded-lg bg-blue-500/20 hover:bg-blue-500/30 disabled:bg-gray-500/20 disabled:cursor-not-allowed transition-colors text-left text-sm"
                          >
                            Grant Access: Question {i + 1} - {q.questionText}
                          </button>
                        ))}
                      </div>
                    </details>
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Decrypt */}
            {survey.finalized && (
              <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center text-green-400 font-bold">
                    3
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold mb-2">Decrypt Results</h3>
                    <p className="text-sm opacity-60 mb-3">
                      After granting access to all questions, decrypt the results to view statistics.
                    </p>
                    <button
                      onClick={handleDecryptAll}
                      disabled={isDecrypting || isLoading}
                      className="px-6 py-2 rounded-lg bg-green-500 hover:bg-green-600 disabled:bg-gray-500 disabled:cursor-not-allowed transition-colors"
                    >
                      {isDecrypting ? "Decrypting..." : "Decrypt All Results"}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Not Creator Notice */}
      {!isCreator && (
        <div className="glass rounded-lg p-6 mb-6 text-center">
          <p className="text-lg opacity-60">
            Only the survey creator can view results.
          </p>
          {survey.publicResults && (
            <p className="text-sm opacity-40 mt-2">
              This survey has public results, but it needs to be finalized first.
            </p>
          )}
        </div>
      )}

      {/* Results Display */}
      {decryptedResults.length > 0 && (
        <div className="space-y-6">
          <h2 className="text-2xl font-bold">Decrypted Results</h2>
          {decryptedResults.map((result, idx) => {
            const question = questions[result.questionIndex];
            if (!question) return null;

            const total = result.optionCounts.reduce((sum, count) => sum + count, 0);

            return (
              <div key={idx} className="glass rounded-lg p-6">
                <h3 className="font-bold text-lg mb-4">
                  Question {result.questionIndex + 1}: {question.questionText}
                </h3>

                <div className="space-y-3">
                  {question.options.map((option, oIdx) => {
                    const count = result.optionCounts[oIdx] || 0;
                    const percentage = total > 0 ? ((count / total) * 100).toFixed(1) : "0.0";

                    return (
                      <div key={oIdx}>
                        <div className="flex justify-between text-sm mb-1">
                          <span>{option}</span>
                          <span className="opacity-60">
                            {count} ({percentage}%)
                          </span>
                        </div>
                        <div className="w-full bg-white/10 rounded-full h-2">
                          <div
                            className="bg-primary h-2 rounded-full transition-all duration-500"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-4 pt-4 border-t border-white/10 text-sm opacity-60">
                  Total responses: {total}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* No Results Yet */}
      {survey.finalized && decryptedResults.length === 0 && isCreator && (
        <div className="glass rounded-lg p-12 text-center">
          <p className="text-lg opacity-60">
            Results are ready to be decrypted. Follow the steps above.
          </p>
        </div>
      )}
    </main>
  );
}
