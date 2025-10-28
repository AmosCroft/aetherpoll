/**
 * 参与问卷页面
 */

"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useWallet } from "../../../hooks/useWallet";
import { useFhevm } from "../../../hooks/useFhevm";
import { useAetherPoll } from "../../../hooks/useAetherPoll";
import type { SurveyInfo, QuestionInfo } from "../../../hooks/useAetherPoll";

export default function SurveyPage() {
  const params = useParams();
  const router = useRouter();
  const surveyId = parseInt(params.id as string);

  const { account, chainId, isConnected, provider } = useWallet();
  const { instance: fhevmInstance } = useFhevm(provider, isConnected);
  const { getSurvey, getQuestion, hasResponded, submitResponse, isLoading, isContractReady } =
    useAetherPoll(fhevmInstance, account, chainId);

  const [survey, setSurvey] = useState<SurveyInfo | null>(null);
  const [questions, setQuestions] = useState<QuestionInfo[]>([]);
  const [answers, setAnswers] = useState<number[]>([]);
  const [alreadyResponded, setAlreadyResponded] = useState(false);

  useEffect(() => {
    // 等待合约就绪后再加载问卷
    if (!isContractReady) {
      console.log("[SurveyPage] Waiting for contract to initialize...");
      return;
    }

    const loadSurvey = async () => {
      console.log("[SurveyPage] Loading survey", surveyId);
      const info = await getSurvey(surveyId);
      if (!info || info.creator === "0x0000000000000000000000000000000000000000") {
        alert(`Survey #${surveyId} not found. Please create a survey first or browse existing surveys.`);
        router.push("/browse");
        return;
      }

      setSurvey(info);

      const qs = [];
      for (let i = 0; i < Number(info.questionCount); i++) {
        const q = await getQuestion(surveyId, i);
        console.log(`[SurveyPage] Question ${i} loaded:`, q);
        if (q) qs.push(q);
      }
      console.log("[SurveyPage] All questions loaded:", qs);
      setQuestions(qs);
      setAnswers(new Array(qs.length).fill(-1));

      // 只有连接钱包后才检查是否已回答
      if (isConnected && account) {
        const responded = await hasResponded(surveyId);
        setAlreadyResponded(responded);
      }
    };

    loadSurvey();
  }, [surveyId, getSurvey, getQuestion, hasResponded, isConnected, account, router, isContractReady]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isConnected || !account) {
      alert("Please connect your wallet to submit your answers");
      return;
    }

    if (answers.some((a) => a === -1)) {
      alert("Please answer all questions");
      return;
    }

    if (!survey) return;

    if (Date.now() / 1000 >= Number(survey.endTime)) {
      alert("Survey has ended");
      return;
    }

    try {
      await submitResponse(surveyId, answers);
      alert("Response submitted successfully!");
      router.push("/my-responses");
    } catch (error: any) {
      alert(`Failed to submit: ${error.message}`);
    }
  };

  if (!survey) {
    return (
      <main className="max-w-4xl mx-auto px-4 py-12">
        <div className="flex justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
        </div>
      </main>
    );
  }

  const isEnded = Date.now() / 1000 >= Number(survey.endTime);

  return (
    <main className="max-w-4xl mx-auto px-4 py-12">
      {/* Survey Header */}
      <div className="glass rounded-lg p-6 mb-6">
        <div className="flex justify-between items-start mb-3">
          <h1 className="text-3xl font-bold">{survey.title}</h1>
          <span
            className={`text-sm px-3 py-1 rounded-full ${
              isEnded
                ? "bg-gray-500/20 text-gray-400"
                : "bg-green-500/20 text-green-400"
            }`}
          >
            {isEnded ? "Ended" : "Active"}
          </span>
        </div>
        <p className="text-lg opacity-80 mb-4">{survey.description}</p>
        <div className="flex justify-between text-sm opacity-60">
          <span>{Number(survey.responseCount)} responses</span>
          <span>
            {isEnded
              ? "Ended"
              : `Ends ${new Date(Number(survey.endTime) * 1000).toLocaleDateString()}`}
          </span>
        </div>
      </div>

      {alreadyResponded ? (
        <div className="glass rounded-lg p-6 text-center">
          <p className="text-xl mb-4">You have already responded to this survey</p>
          <button
            onClick={() => router.push("/my-responses")}
            className="px-6 py-2 rounded-lg bg-primary hover:bg-primary/90 transition-colors"
          >
            View My Responses
          </button>
        </div>
      ) : isEnded ? (
        <div className="glass rounded-lg p-6 text-center">
          <p className="text-xl mb-4">This survey has ended</p>
          {survey.creator.toLowerCase() === account?.toLowerCase() && (
            <button
              onClick={() => router.push(`/survey/${surveyId}/results`)}
              className="px-6 py-2 rounded-lg bg-primary hover:bg-primary/90 transition-colors"
            >
              View Results
            </button>
          )}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {questions.map((question, qIndex) => (
            <div key={qIndex} className="glass rounded-lg p-6">
              <h3 className="font-semibold mb-4">
                {qIndex + 1}. {question.questionText}
              </h3>

              {question.qType === 0 && (
                // Single Choice
                <div className="space-y-2">
                  {question.options.map((option, oIndex) => (
                    <label
                      key={oIndex}
                      className="flex items-center p-3 rounded-lg bg-white/5 hover:bg-white/10 cursor-pointer transition-colors"
                    >
                      <input
                        type="radio"
                        name={`question-${qIndex}`}
                        checked={answers[qIndex] === oIndex}
                        onChange={() => {
                          const newAnswers = [...answers];
                          newAnswers[qIndex] = oIndex;
                          setAnswers(newAnswers);
                        }}
                        className="mr-3"
                      />
                      <span>{option}</span>
                    </label>
                  ))}
                </div>
              )}

              {question.qType === 2 && (
                // Rating (1-5)
                <div className="flex gap-4 justify-center">
                  {[0, 1, 2, 3, 4].map((rating) => (
                    <button
                      key={rating}
                      type="button"
                      onClick={() => {
                        const newAnswers = [...answers];
                        newAnswers[qIndex] = rating;
                        setAnswers(newAnswers);
                      }}
                      className={`w-12 h-12 rounded-lg font-bold transition-all ${
                        answers[qIndex] === rating
                          ? "bg-primary text-white scale-110"
                          : "bg-white/10 hover:bg-white/20"
                      }`}
                    >
                      {rating + 1}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}

          <button
            type="submit"
            disabled={isLoading || answers.some((a) => a === -1)}
            className="w-full py-3 rounded-lg bg-primary hover:bg-primary/90 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? "Submitting..." : "Submit Responses"}
          </button>
        </form>
      )}
    </main>
  );
}

