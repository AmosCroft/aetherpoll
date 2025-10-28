/**
 * 调试页面 - 检查合约连接状态
 */

"use client";

import { useEffect, useState } from "react";
import { useWallet } from "../../hooks/useWallet";
import { useFhevm } from "../../hooks/useFhevm";
import { useAetherPoll } from "../../hooks/useAetherPoll";
import { AetherPollAddresses } from "../../abi/AetherPollAddresses";

export default function DebugPage() {
  const { account, chainId, isConnected, provider } = useWallet();
  const { instance: fhevmInstance } = useFhevm(provider, isConnected);
  const { getSurvey } = useAetherPoll(fhevmInstance, account, chainId);

  const [surveyData, setSurveyData] = useState<any>(null);
  const [testResult, setTestResult] = useState<string>("");

  const testContractConnection = async () => {
    setTestResult("Testing...");
    try {
      const survey = await getSurvey(0);
      setSurveyData(survey);
      if (survey && survey.creator !== "0x0000000000000000000000000000000000000000") {
        setTestResult("✅ Successfully fetched survey 0!");
      } else {
        setTestResult("❌ Survey 0 not found or has zero address");
      }
    } catch (error: any) {
      setTestResult(`❌ Error: ${error.message}`);
    }
  };

  return (
    <main className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-6">🔍 Debug Panel</h1>

      {/* Wallet Status */}
      <div className="glass rounded-lg p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">Wallet Status</h2>
        <div className="space-y-2 font-mono text-sm">
          <div>
            <span className="font-bold">Connected:</span>{" "}
            <span className={isConnected ? "text-green-500" : "text-red-500"}>
              {isConnected ? "✅ Yes" : "❌ No"}
            </span>
          </div>
          <div>
            <span className="font-bold">Account:</span>{" "}
            {account || "Not connected"}
          </div>
          <div>
            <span className="font-bold">Chain ID:</span>{" "}
            <span className={chainId === 31337 ? "text-green-500" : "text-yellow-500"}>
              {chainId || "Unknown"}
              {chainId === 31337 && " (Localhost ✅)"}
            </span>
          </div>
        </div>
      </div>

      {/* Contract Info */}
      <div className="glass rounded-lg p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">Contract Info</h2>
        <div className="space-y-2 font-mono text-sm">
          <div>
            <span className="font-bold">Contract Address (31337):</span>
            <div className="break-all text-xs mt-1">
              {AetherPollAddresses["31337"]?.address || "Not deployed"}
            </div>
          </div>
          <div>
            <span className="font-bold">Contract Address (11155111):</span>
            <div className="break-all text-xs mt-1">
              {AetherPollAddresses["11155111"]?.address || "Not deployed"}
            </div>
          </div>
          <div>
            <span className="font-bold">Current Chain Contract:</span>
            <div className="break-all text-xs mt-1">
              {chainId && AetherPollAddresses[chainId.toString() as keyof typeof AetherPollAddresses]?.address}
            </div>
          </div>
        </div>
      </div>

      {/* FHEVM Status */}
      <div className="glass rounded-lg p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">FHEVM Status</h2>
        <div className="space-y-2 font-mono text-sm">
          <div>
            <span className="font-bold">FHEVM Instance:</span>{" "}
            <span className={fhevmInstance ? "text-green-500" : "text-red-500"}>
              {fhevmInstance ? "✅ Initialized" : "❌ Not initialized"}
            </span>
          </div>
        </div>
      </div>

      {/* Contract Test */}
      <div className="glass rounded-lg p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">Contract Connection Test</h2>
        <button
          onClick={testContractConnection}
          className="px-4 py-2 bg-primary text-white rounded-lg hover:opacity-80 transition-opacity"
        >
          Test getSurvey(0)
        </button>
        
        {testResult && (
          <div className="mt-4 p-4 bg-gray-100 dark:bg-gray-800 rounded-lg">
            <div className="font-mono text-sm">{testResult}</div>
          </div>
        )}

        {surveyData && (
          <div className="mt-4 p-4 bg-gray-100 dark:bg-gray-800 rounded-lg">
            <h3 className="font-bold mb-2">Survey Data:</h3>
            <pre className="text-xs overflow-auto">
              {JSON.stringify(surveyData, (key, value) =>
                typeof value === 'bigint' ? value.toString() : value,
                2
              )}
            </pre>
          </div>
        )}
      </div>

      {/* Instructions */}
      <div className="glass rounded-lg p-6">
        <h2 className="text-xl font-semibold mb-4">📋 Troubleshooting</h2>
        <ul className="space-y-2 text-sm">
          <li>✅ Hardhat node should be running on port 8545</li>
          <li>✅ MetaMask should be connected to Localhost 31337</li>
          <li>✅ Contract should be deployed (address not zero)</li>
          <li>✅ Browser console (F12) should show connection logs</li>
        </ul>
      </div>
    </main>
  );
}

