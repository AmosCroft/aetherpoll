/**
 * 创建问卷页面
 */

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useWallet } from "../../hooks/useWallet";
import { useFhevm } from "../../hooks/useFhevm";
import { useAetherPoll } from "../../hooks/useAetherPoll";
import type { QuestionInput } from "../../hooks/useAetherPoll";

export default function CreatePage() {
  const router = useRouter();
  const { account, chainId, isConnected, provider } = useWallet();
  const { instance: fhevmInstance } = useFhevm(provider, isConnected);
  const { createSurvey, isLoading } = useAetherPoll(fhevmInstance, account, chainId);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [endDate, setEndDate] = useState("");
  const [publicResults, setPublicResults] = useState(true);
  const [questions, setQuestions] = useState<QuestionInput[]>([
    {
      questionText: "",
      qType: 0, // Single Choice
      optionCount: 2,
      options: ["Option 1", "Option 2"],
    },
  ]);

  const addQuestion = () => {
    if (questions.length >= 10) return;
    setQuestions([
      ...questions,
      {
        questionText: "",
        qType: 0,
        optionCount: 2,
        options: ["Option 1", "Option 2"],
      },
    ]);
  };

  const removeQuestion = (index: number) => {
    setQuestions(questions.filter((_, i) => i !== index));
  };

  const updateQuestion = (index: number, field: keyof QuestionInput, value: any) => {
    const updated = [...questions];
    updated[index] = { ...updated[index], [field]: value };
    setQuestions(updated);
  };

  const addOption = (questionIndex: number) => {
    const updated = [...questions];
    const question = updated[questionIndex];
    if (question.options.length >= 8) return;
    
    question.options.push(`Option ${question.options.length + 1}`);
    question.optionCount = question.options.length;
    setQuestions(updated);
  };

  const updateOption = (questionIndex: number, optionIndex: number, value: string) => {
    const updated = [...questions];
    updated[questionIndex].options[optionIndex] = value;
    setQuestions(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isConnected) {
      alert("Please connect your wallet");
      return;
    }

    if (!title || !description || !endDate) {
      alert("Please fill in all required fields");
      return;
    }

    const endTimestamp = Math.floor(new Date(endDate).getTime() / 1000);
    if (endTimestamp <= Date.now() / 1000) {
      alert("End date must be in the future");
      return;
    }

    try {
      const result = await createSurvey(
        title,
        description,
        endTimestamp,
        publicResults,
        questions
      );

      alert(`Survey created successfully! Survey ID: ${result.surveyId}`);
      router.push(`/survey/${result.surveyId}`);
    } catch (error: any) {
      alert(`Failed to create survey: ${error.message}`);
    }
  };

  if (!isConnected) {
    return (
      <main className="max-w-4xl mx-auto px-4 py-12">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">Create Survey</h1>
          <p className="text-lg opacity-80">
            Please connect your wallet to create a survey
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold mb-8">Create Survey</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <div className="glass rounded-lg p-6">
          <h2 className="text-2xl font-semibold mb-4">Basic Information</h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                Survey Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="What is your survey about?"
                className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:border-primary focus:outline-none"
                maxLength={100}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Description *
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe your survey..."
                className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:border-primary focus:outline-none"
                rows={3}
                maxLength={500}
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  End Date *
                </label>
                <input
                  type="datetime-local"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:border-primary focus:outline-none"
                  required
                />
              </div>

              <div className="flex items-center">
                <label className="flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={publicResults}
                    onChange={(e) => setPublicResults(e.target.checked)}
                    className="mr-2"
                  />
                  <span className="text-sm">Make results public</span>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Questions */}
        <div className="glass rounded-lg p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-semibold">Questions</h2>
            <button
              type="button"
              onClick={addQuestion}
              disabled={questions.length >= 10}
              className="px-4 py-2 rounded-lg bg-primary/20 hover:bg-primary/30 transition-colors disabled:opacity-50"
            >
              + Add Question
            </button>
          </div>

          <div className="space-y-4">
            {questions.map((question, qIndex) => (
              <div key={qIndex} className="p-4 rounded-lg bg-white/5 border border-white/10">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="font-medium">Question {qIndex + 1}</h3>
                  {questions.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeQuestion(qIndex)}
                      className="text-red-400 hover:text-red-300"
                    >
                      Remove
                    </button>
                  )}
                </div>

                <input
                  type="text"
                  value={question.questionText}
                  onChange={(e) =>
                    updateQuestion(qIndex, "questionText", e.target.value)
                  }
                  placeholder="Enter your question..."
                  className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:border-primary focus:outline-none mb-3"
                  maxLength={200}
                  required
                />

                <div className="mb-3">
                  <label className="block text-sm mb-2">Type</label>
                  <select
                    value={question.qType}
                    onChange={(e) =>
                      updateQuestion(qIndex, "qType", parseInt(e.target.value))
                    }
                    className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:border-primary focus:outline-none"
                  >
                    <option value={0}>Single Choice</option>
                    <option value={2}>Rating (1-5)</option>
                  </select>
                </div>

                {question.qType === 0 && (
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <label className="block text-sm">Options</label>
                      <button
                        type="button"
                        onClick={() => addOption(qIndex)}
                        disabled={question.options.length >= 8}
                        className="text-xs px-2 py-1 rounded bg-primary/20 hover:bg-primary/30 disabled:opacity-50"
                      >
                        + Add Option
                      </button>
                    </div>
                    <div className="space-y-2">
                      {question.options.map((option, oIndex) => (
                        <input
                          key={oIndex}
                          type="text"
                          value={option}
                          onChange={(e) =>
                            updateOption(qIndex, oIndex, e.target.value)
                          }
                          placeholder={`Option ${oIndex + 1}`}
                          className="w-full px-3 py-2 text-sm rounded bg-white/5 border border-white/10 focus:border-primary focus:outline-none"
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-3 rounded-lg bg-primary hover:bg-primary/90 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? "Creating Survey..." : "Create Survey"}
        </button>
      </form>
    </main>
  );
}

