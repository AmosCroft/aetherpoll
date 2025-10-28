import { task } from "hardhat/config";
import type { HardhatRuntimeEnvironment } from "hardhat/types";

task("create-test-survey", "Create a test survey for development")
  .setAction(async (taskArgs, hre: HardhatRuntimeEnvironment) => {
    const { ethers, deployments } = hre;

    // Get contract
    const deployment = await deployments.get("AetherPoll");
    const contract = await ethers.getContractAt("AetherPoll", deployment.address);

    const [signer] = await ethers.getSigners();
    console.log(`Creating test survey with account: ${signer.address}`);

    // Set end time to 1 day from now
    const endTime = Math.floor(Date.now() / 1000) + 86400;

    // Create questions
    const questions = [
      {
        questionText: "What is your favorite programming language?",
        qType: 0, // Single choice
        optionCount: 4,
        options: ["JavaScript", "Python", "Rust", "Solidity"],
      },
      {
        questionText: "How would you rate your experience with FHEVM?",
        qType: 2, // Rating (1-5)
        optionCount: 5,
        options: ["1", "2", "3", "4", "5"],
      },
      {
        questionText: "Which blockchain do you use most?",
        qType: 0, // Single choice
        optionCount: 3,
        options: ["Ethereum", "Polygon", "Other"],
      },
    ];

    console.log("\nCreating survey...");
    const tx = await contract.createSurvey(
      "Developer Experience Survey",
      "Help us understand your experience with blockchain development and FHEVM",
      endTime,
      true, // public results
      questions
    );

    console.log(`Transaction hash: ${tx.hash}`);
    console.log("Waiting for confirmation...");

    const receipt = await tx.wait();
    console.log(`✅ Survey created successfully!`);
    console.log(`Block: ${receipt.blockNumber}`);
    console.log(`Gas used: ${receipt.gasUsed.toString()}`);

    // Parse event to get survey ID
    const event = receipt.logs.find((log: any) => {
      try {
        const parsed = contract.interface.parseLog(log);
        return parsed?.name === "SurveyCreated";
      } catch {
        return false;
      }
    });

    if (event) {
      const parsed = contract.interface.parseLog(event);
      const surveyId = parsed?.args[0];
      console.log(`\n📋 Survey ID: ${surveyId}`);
      console.log(`🔗 View at: http://localhost:3000/survey/${surveyId}`);
    }

    // Get survey info
    const survey = await contract.getSurvey(0);
    console.log(`\n📊 Survey Info:`);
    console.log(`   Title: ${survey.title}`);
    console.log(`   Creator: ${survey.creator}`);
    console.log(`   Questions: ${survey.questionCount}`);
    console.log(`   End Time: ${new Date(Number(survey.endTime) * 1000).toLocaleString()}`);
  });

