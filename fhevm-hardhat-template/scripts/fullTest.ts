import { ethers, deployments } from "hardhat";
import { MockFhevmInstance } from "@fhevm/mock-utils";

async function main() {
  console.log("=== Full Survey Test ===\n");

  const deployment = await deployments.get("AetherPoll");
  const contract = await ethers.getContractAt("AetherPoll", deployment.address);
  const [alice, bob] = await ethers.getSigners();

  console.log(`Contract: ${deployment.address}`);
  console.log(`Alice: ${alice.address}`);
  console.log(`Bob: ${bob.address}\n`);

  // 创建 Mock 实例
  const contractAddress = await contract.getAddress();
  const provider = ethers.provider;
  
  const aliceInstance = await MockFhevmInstance.create(provider, alice);
  const bobInstance = await MockFhevmInstance.create(provider, bob);

  try {
    // 步骤 1：提交回答（Alice）
    console.log("Step 1: Alice submitting response...");
    const input1 = aliceInstance.createEncryptedInput(contractAddress, alice.address);
    input1.add8(0); // Q1: option 0
    input1.add8(4); // Q2: rating 5 (index 4)
    input1.add8(0); // Q3: option 0
    const encrypted1 = input1.encrypt();

    let tx = await contract
      .connect(alice)
      .submitResponse(0, encrypted1.handles, encrypted1.inputProof);
    await tx.wait();
    console.log("✅ Alice's response submitted\n");

    // 步骤 2：提交回答（Bob）
    console.log("Step 2: Bob submitting response...");
    const input2 = bobInstance.createEncryptedInput(contractAddress, bob.address);
    input2.add8(1); // Q1: option 1
    input2.add8(3); // Q2: rating 4 (index 3)
    input2.add8(1); // Q3: option 1
    const encrypted2 = input2.encrypt();

    tx = await contract
      .connect(bob)
      .submitResponse(0, encrypted2.handles, encrypted2.inputProof);
    await tx.wait();
    console.log("✅ Bob's response submitted\n");

    // 步骤 3：最终化问卷
    console.log("Step 3: Finalizing survey...");
    tx = await contract.connect(alice).finalizeSurvey(0);
    await tx.wait();
    console.log("✅ Survey finalized\n");

    // 步骤 4：授权访问结果
    console.log("Step 4: Granting access to results...");
    for (let q = 0; q < 3; q++) {
      try {
        tx = await contract.connect(alice).allowResultAccess(0, q);
        await tx.wait();
        console.log(`✅ Access granted for question ${q}`);
      } catch (err: any) {
        console.error(`❌ Failed to grant access for question ${q}:`, err.message);
      }
    }

    console.log("\n=== Test Complete ===");
    console.log("\nNow you can:");
    console.log("1. Refresh your browser");
    console.log("2. Visit: http://localhost:3000/survey/0/results");
    console.log("3. Click 'Decrypt All Results' to see the statistics");
  } catch (error: any) {
    console.error("Error:", error.message);
    throw error;
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

