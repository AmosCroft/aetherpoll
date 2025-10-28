import { ethers, deployments } from "hardhat";

async function main() {
  console.log("Checking survey status...\n");

  // Get contract
  const deployment = await deployments.get("AetherPoll");
  const contract = await ethers.getContractAt("AetherPoll", deployment.address);

  console.log(`Contract address: ${deployment.address}`);
  console.log(`Network: localhost (31337)\n`);

  try {
    // Check survey 0
    console.log("=== Survey 0 ===");
    const survey0 = await contract.getSurvey(0);
    console.log("Creator:", survey0[0]);
    console.log("Title:", survey0[1]);
    console.log("Description:", survey0[2]);
    console.log("Question Count:", survey0[7].toString());
    console.log("Response Count:", survey0[5].toString());
    
    if (survey0[0] === ethers.ZeroAddress) {
      console.log("❌ Survey 0 does not exist (creator is zero address)");
    } else {
      console.log("✅ Survey 0 exists");
    }
    
    // Check questions
    console.log("\n📝 Questions:");
    const questionCount = Number(survey0[7]);
    for (let i = 0; i < questionCount; i++) {
      const question = await contract.getQuestion(0, i);
      console.log(`\nQuestion ${i}:`);
      console.log(`  Text: ${question[0]}`);
      console.log(`  Type: ${question[1]} (0=Single, 1=Multiple, 2=Rating)`);
      console.log(`  Option Count: ${question[2]}`);
      console.log(`  Options:`, question[3]);
      console.log(`  Options Length:`, question[3].length);
    }
  } catch (error: any) {
    console.error("❌ Error reading survey 0:", error.message);
    console.error(error);
  }

  console.log("\n");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
