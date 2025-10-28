import { ethers } from "ethers";

/**
 * 检查本地 Hardhat 节点是否运行
 * 用于 dev:mock 模式
 */
async function checkIfHardhatNodeIsRunning() {
  const provider = new ethers.JsonRpcProvider("http://localhost:8545");

  try {
    const blockNumber = await provider.getBlockNumber();
    console.log(`✅ Hardhat node is running. Current block: ${blockNumber}`);
  } catch (error) {
    console.error("\n");
    console.error("===============================================================================\n");
    console.error(" ❌ Local Hardhat Node is NOT running!\n");
    console.error("   To start Hardhat Node:");
    console.error("   ----------------------");
    console.error("   ✅ 1. Open a new terminal");
    console.error("   ✅ 2. cd ../fhevm-hardhat-template");
    console.error("   ✅ 3. Run: npx hardhat node\n");
    console.error("===============================================================================\n");
    console.error("\n");
    process.exit(1);
  } finally {
    provider.destroy();
  }
}

checkIfHardhatNodeIsRunning();

