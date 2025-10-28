import { ethers, deployments } from "hardhat";

async function main() {
  console.log("Debugging Survey...\n");

  const deployment = await deployments.get("AetherPoll");
  const contract = await ethers.getContractAt("AetherPoll", deployment.address);
  const [signer] = await ethers.getSigners();

  console.log(`Contract address: ${deployment.address}`);
  console.log(`Signer address: ${signer.address}\n`);

  try {
    const survey = await contract.getSurvey(0);
    console.log("=== Survey 0 Info ===");
    console.log(`Creator: ${survey[0]}`);
    console.log(`Title: ${survey[1]}`);
    console.log(`Finalized: ${survey[6]}`);
    console.log(`Public Results: ${survey[4]}`);
    console.log(`Question Count: ${survey[7].toString()}\n`);

    if (survey[6]) {
      console.log("✅ Survey is finalized");
      
      // 尝试直接调用 allowResultAccess
      console.log("\nTrying to call allowResultAccess for question 0...");
      try {
        // 使用 staticCall 测试不实际发送交易
        await contract.allowResultAccess.staticCall(0, 0);
        console.log("✅ allowResultAccess would succeed");
      } catch (err: any) {
        console.error("❌ allowResultAccess would fail:");
        console.error(err.message);
        
        // 尝试解析错误
        if (err.data) {
          console.error("Error data:", err.data);
        }
      }
      
      // 检查 encryptedResults 是否存在
      console.log("\nChecking encrypted results...");
      try {
        const result0 = await contract.getEncryptedResult(0, 0, 0);
        console.log("✅ Can read encrypted result for Q0, Option 0");
      } catch (err: any) {
        console.error("❌ Cannot read encrypted result:", err.message);
      }
    } else {
      console.log("❌ Survey is NOT finalized yet");
      console.log("Please finalize the survey first");
    }
  } catch (error: any) {
    console.error("Error:", error.message);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });


