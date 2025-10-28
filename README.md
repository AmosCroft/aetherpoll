# AetherPoll

**A Fully On-Chain Privacy-Preserving Survey Platform Built on FHEVM**

AetherPoll is a fully on-chain privacy-preserving survey platform built on FHEVM (Fully Homomorphic Encryption Virtual Machine). It enables creators to conduct surveys where all responses are encrypted and computed homomorphically on-chain, ensuring complete privacy protection. Users submit encrypted answers using FHEVM's native euint types, while survey creators can decrypt aggregated statistical results without accessing individual responses. The platform supports various question types including single-choice, multiple-choice, and rating scales, with batch authorization optimization for improved user experience. AetherPoll eliminates reliance on third-party services like IPFS, providing a trustless and decentralized survey solution.

## 🌟 Key Features

- **🔐 Complete Privacy**: All responses encrypted using FHEVM homomorphic encryption
- **📊 On-Chain Aggregation**: Statistical results computed directly on blockchain
- **🚀 Batch Optimization**: One-click authorization for all questions (saves gas fees)
- **🌐 Fully Decentralized**: No reliance on IPFS or third-party services
- **💎 Multiple Question Types**: Single-choice, multiple-choice, and rating scales
- **⚡ Dual-Mode Support**: Local development (Mock) and testnet (Real FHEVM)

## 🏗️ Architecture

### Smart Contracts (`fhevm-hardhat-template/`)
- **AetherPoll.sol**: Main survey contract with FHEVM integration
- **SepoliaConfig**: FHEVM configuration for Sepolia testnet
- Built with Solidity 0.8.27 and FHEVM native types (`euint8`, `euint32`, `ebool`)

### Frontend (`aetherpoll-frontend/`)
- **Next.js 14** with App Router
- **TypeScript** with full type safety
- **Tailwind CSS** with deterministic design system
- **FHEVM SDK Integration**: Dual-mode (Mock/Real) support
- **EIP-6963 Wallet Support**: Multi-wallet compatibility

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ and npm
- MetaMask or compatible Web3 wallet
- Sepolia ETH for testnet deployment

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/AmosCroft/aetherpoll.git
cd aetherpoll
```

2. **Install dependencies**
```bash
# Install contract dependencies
cd fhevm-hardhat-template
npm install

# Install frontend dependencies
cd ../aetherpoll-frontend
npm install
```

3. **Configure environment variables**
```bash
cd ../fhevm-hardhat-template
npx hardhat vars setup
# Set MNEMONIC and INFURA_API_KEY when prompted
```

### Local Development

1. **Start local Hardhat node**
```bash
cd fhevm-hardhat-template
npx hardhat node
```

2. **Deploy contracts**
```bash
npx hardhat deploy --network localhost
```

3. **Create test survey**
```bash
npx hardhat create-test-survey --network localhost
```

4. **Start frontend (Mock mode)**
```bash
cd ../aetherpoll-frontend
npm run dev:mock
```

5. **Access the application**
Open [http://localhost:3000](http://localhost:3000)

### Testnet Deployment

1. **Deploy to Sepolia**
```bash
cd fhevm-hardhat-template
npx hardhat deploy --network sepolia
```

2. **Start frontend (Real FHEVM)**
```bash
cd ../aetherpoll-frontend
npm run dev
```

## 📋 Contract Addresses

| Network | Address | Chain ID |
|---------|---------|----------|
| **Sepolia** | `0xEA66e6718722fF21E7c240Eebb3eAD32f3289A31` | 11155111 |
| Localhost | `0x743E85209BFB728d8fBE65FBe2c65dCc50DbB900` | 31337 |

## 🔧 FHEVM Integration

### Encryption Flow
1. **User Input**: Plain text survey responses
2. **Frontend Encryption**: Using FHEVM SDK (`createEncryptedInput`)
3. **On-Chain Storage**: Encrypted responses stored as `euint8` arrays
4. **Homomorphic Computation**: Statistical aggregation without decryption
5. **Authorized Decryption**: Only survey creators can decrypt final results

### Key Contract Functions
```solidity
// Submit encrypted survey responses
function submitResponse(uint256 surveyId, externalEuint8[] calldata encryptedAnswers, bytes calldata inputProof)

// Finalize survey and compute encrypted statistics
function finalizeSurvey(uint256 surveyId)

// Batch authorization for all questions (Gas optimization)
function allowAllResultAccess(uint256 surveyId)

// Decrypt aggregated results
function getEncryptedResult(uint256 surveyId, uint256 questionIndex, uint256 optionIndex) 
```

### Frontend FHEVM Integration
```typescript
// Dual-mode instance creation
const fhevmInstance = chainId === 31337 
  ? await createMockInstance()      // Local development
  : await createRelayerInstance();  // Sepolia testnet

// Encrypt user responses
const input = fhevmInstance.createEncryptedInput(contractAddress, userAddress);
input.add8(userChoice);
const encrypted = input.encrypt();

// Submit to blockchain
await contract.submitResponse(surveyId, encrypted.handles, encrypted.inputProof);
```

## 📊 User Journey

### For Survey Creators
1. **Connect Wallet** → MetaMask/Web3 wallet connection
2. **Create Survey** → Define questions, options, and settings
3. **Share Survey** → Distribute survey link to participants
4. **End Survey** → Manually end or wait for auto-expiration
5. **Finalize Results** → Compute encrypted statistics on-chain
6. **Grant Access** → One-click batch authorization (optimized!)
7. **Decrypt Results** → View aggregated statistics with charts

### For Participants
1. **Access Survey** → Visit survey link (no wallet needed for viewing)
2. **Connect Wallet** → Required only for submission
3. **Submit Responses** → Encrypted answers sent to blockchain
4. **Confirmation** → Transaction receipt and success notification

## 🛠️ Technical Stack

### Blockchain & Smart Contracts
- **FHEVM (Fully Homomorphic Encryption Virtual Machine)**
- **Solidity 0.8.27**
- **Hardhat** development environment
- **OpenZeppelin** security standards
- **Sepolia Testnet** deployment

### Frontend
- **Next.js 14** with App Router
- **TypeScript** for type safety
- **Tailwind CSS** for styling
- **ethers.js** for blockchain interaction
- **FHEVM SDK** for encryption/decryption

### Development Tools
- **Hardhat Deploy** for deployment management
- **TypeChain** for contract type generation
- **ESLint** and **Prettier** for code quality
- **Vitest** for testing

## 🎨 Design System

The project features a deterministic design system generated from project metadata:
- **Seed**: `sha256(ProjectName + Network + YYYYMM + ContractName)`
- **Theme**: Glassmorphism with blue/cyan/teal color scheme
- **Typography**: Sans-serif (Inter) with 1.25 scaling
- **Layout**: Sidebar navigation with card-based content
- **Responsive**: Mobile-first with three breakpoints

## 🧪 Testing

### Contract Testing
```bash
cd fhevm-hardhat-template
npm test
```

### Frontend Testing  
```bash
cd aetherpoll-frontend
npm test
```

## 📈 Gas Optimization

- **Batch Authorization**: Reduced from N transactions to 1 transaction
- **Efficient Storage**: Optimized struct packing
- **Custom Errors**: Gas-efficient error handling
- **Estimated Costs**:
  - Survey Creation: ~200K gas
  - Response Submission: ~150K gas
  - Batch Authorization: ~100K gas per question

## 🔒 Security Features

- **Access Control**: Creator-only finalization and result access
- **Encryption Verification**: Input proof validation
- **Replay Protection**: Prevent double voting
- **Time Locks**: Survey expiration enforcement
- **Authorization Checks**: FHEVM permission system

## 🌍 Network Support

| Network | Status | FHEVM Mode | Chain ID |
|---------|--------|------------|----------|
| Localhost | ✅ Active | Mock | 31337 |
| Sepolia | ✅ Active | Real | 11155111 |
| Ethereum Mainnet | 🔄 Planned | Real | 1 |

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🔗 Links

- **Live Demo**: [Coming Soon]
- **Contract (Sepolia)**: [0xEA66e6718722fF21E7c240Eebb3eAD32f3289A31](https://sepolia.etherscan.io/address/0xEA66e6718722fF21E7c240Eebb3eAD32f3289A31)
- **FHEVM Documentation**: [docs.zama.ai](https://docs.zama.ai/fhevm)
- **Zama**: [zama.ai](https://www.zama.ai/)

## 🙏 Acknowledgments

- **Zama** for the groundbreaking FHEVM technology
- **Ethereum Foundation** for Sepolia testnet
- **Next.js** and **Hardhat** teams for excellent development tools

---

**Built with ❤️ and ⚡ FHEVM by AmosCroft**
