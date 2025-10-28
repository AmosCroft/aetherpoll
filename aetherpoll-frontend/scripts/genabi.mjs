import * as fs from "fs";
import * as path from "path";

const CONTRACT_NAME = "AetherPoll";

// 相对路径指向 fhevm-hardhat-template
const hardhatDir = path.resolve("../fhevm-hardhat-template");
const outdir = path.resolve("./abi");

const line = "\n===================================================================\n";

// 创建输出目录
if (!fs.existsSync(outdir)) {
  fs.mkdirSync(outdir, { recursive: true });
}

// 检查 hardhat 目录
if (!fs.existsSync(hardhatDir)) {
  console.error(
    `${line}Unable to locate ../fhevm-hardhat-template${line}`
  );
  process.exit(1);
}

const deploymentsDir = path.join(hardhatDir, "deployments");

/**
 * 读取部署文件
 */
function readDeployment(chainName, chainId, contractName, optional = false) {
  const chainDeploymentDir = path.join(deploymentsDir, chainName);

  if (!fs.existsSync(chainDeploymentDir)) {
    if (!optional) {
      console.error(
        `${line}Unable to locate '${chainDeploymentDir}'.\n\n` +
        `Please deploy the contract:\n` +
        `  cd ../fhevm-hardhat-template\n` +
        `  npx hardhat deploy --network ${chainName}${line}`
      );
      process.exit(1);
    }
    return undefined;
  }

  const deploymentFile = path.join(chainDeploymentDir, `${contractName}.json`);
  
  if (!fs.existsSync(deploymentFile)) {
    if (!optional) {
      console.error(
        `${line}Unable to locate '${deploymentFile}'.\n\n` +
        `Please deploy ${contractName}:${line}`
      );
      process.exit(1);
    }
    return undefined;
  }

  const jsonString = fs.readFileSync(deploymentFile, "utf-8");
  const obj = JSON.parse(jsonString);
  obj.chainId = chainId;
  obj.chainName = chainName;

  return obj;
}

// 读取 localhost 部署（可选，便于构建）
let deployLocalhost = readDeployment("localhost", 31337, CONTRACT_NAME, true);
if (!deployLocalhost) {
  console.warn(`⚠️  Localhost deployment not found. Using placeholder.`);
  deployLocalhost = {
    abi: [],
    address: "0x0000000000000000000000000000000000000000",
    chainId: 31337,
    chainName: "localhost"
  };
}

// 读取 Sepolia 部署（可选）
let deploySepolia = readDeployment("sepolia", 11155111, CONTRACT_NAME, true);
if (!deploySepolia) {
  // 如果 Sepolia 未部署，使用零地址占位
  deploySepolia = { 
    abi: deployLocalhost.abi, 
    address: "0x0000000000000000000000000000000000000000",
    chainId: 11155111,
    chainName: "sepolia"
  };
  console.warn(`⚠️  Sepolia deployment not found. Using placeholder address.`);
}

// 验证 ABI 一致性
if (deployLocalhost && deploySepolia) {
  if (JSON.stringify(deployLocalhost.abi) !== JSON.stringify(deploySepolia.abi)) {
    console.error(
      `${line}ABI mismatch between localhost and Sepolia deployments.` +
      `\nPlease re-deploy contracts on both networks.${line}`
    );
    process.exit(1);
  }
}

// 生成 ABI TypeScript 文件
const tsABI = `/*
 * This file is auto-generated.
 * Command: 'npm run genabi'
 * DO NOT EDIT MANUALLY
 */

export const ${CONTRACT_NAME}ABI = ${JSON.stringify({ abi: deployLocalhost.abi }, null, 2)} as const;
`;

// 生成地址映射 TypeScript 文件
const tsAddresses = `/*
 * This file is auto-generated.
 * Command: 'npm run genabi'
 * DO NOT EDIT MANUALLY
 */

export const ${CONTRACT_NAME}Addresses = {
  "11155111": {
    address: "${deploySepolia.address}",
    chainId: 11155111,
    chainName: "sepolia"
  },
  "31337": {
    address: "${deployLocalhost.address}",
    chainId: 31337,
    chainName: "localhost"
  },
} as const;

export type SupportedChainId = keyof typeof ${CONTRACT_NAME}Addresses;
`;

// 写入文件
const abiPath = path.join(outdir, `${CONTRACT_NAME}ABI.ts`);
const addressesPath = path.join(outdir, `${CONTRACT_NAME}Addresses.ts`);

fs.writeFileSync(abiPath, tsABI, "utf-8");
fs.writeFileSync(addressesPath, tsAddresses, "utf-8");

console.log(`✅ Generated: ${abiPath}`);
console.log(`✅ Generated: ${addressesPath}`);
console.log(`\nContract Addresses:`);
console.log(`  Localhost (31337): ${deployLocalhost.address}`);
console.log(`  Sepolia (11155111): ${deploySepolia.address}`);

