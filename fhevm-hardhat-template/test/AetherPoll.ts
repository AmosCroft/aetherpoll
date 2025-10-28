import { expect } from "chai";
import { ethers, deployments } from "hardhat";
import { AetherPoll } from "../types";
import { HardhatEthersSigner } from "@nomicfoundation/hardhat-ethers/signers";
import { createInstances, createInstancesPermissioned } from "../test/instance";
import { getSigners, initSigners } from "../test/signers";
import type { FhevmInstances } from "../test/instance";

describe("AetherPoll", function () {
  let contract: AetherPoll;
  let owner: HardhatEthersSigner;
  let user1: HardhatEthersSigner;
  let user2: HardhatEthersSigner;
  let instances: FhevmInstances;

  before(async function () {
    await initSigners();
    const signers = await getSigners();
    owner = signers.alice;
    user1 = signers.bob;
    user2 = signers.carol;
  });

  beforeEach(async function () {
    await deployments.fixture(["AetherPoll"]);
    const deployment = await deployments.get("AetherPoll");
    contract = (await ethers.getContractAt("AetherPoll", deployment.address)) as unknown as AetherPoll;
    instances = await createInstances(deployment.address, ethers, signers);
  });

  describe("创建问卷", function () {
    it("应该成功创建单选问卷", async function () {
      const endTime = Math.floor(Date.now() / 1000) + 3600; // 1小时后
      
      const questions = [
        {
          questionText: "What is your favorite color?",
          qType: 0, // Single
          optionCount: 3,
          options: ["Red", "Blue", "Green"],
        },
      ];

      const tx = await contract
        .connect(owner)
        .createSurvey("Color Survey", "A survey about colors", endTime, true, questions);

      await tx.wait();

      const survey = await contract.getSurvey(0);
      expect(survey.creator).to.equal(owner.address);
      expect(survey.title).to.equal("Color Survey");
      expect(survey.responseCount).to.equal(0);
      expect(survey.finalized).to.be.false;
    });

    it("应该拒绝过去的截止时间", async function () {
      const endTime = Math.floor(Date.now() / 1000) - 3600; // 1小时前
      
      const questions = [
        {
          questionText: "Test question",
          qType: 0,
          optionCount: 2,
          options: ["Yes", "No"],
        },
      ];

      await expect(
        contract.connect(owner).createSurvey("Test", "Test desc", endTime, true, questions)
      ).to.be.revertedWithCustomError(contract, "InvalidEndTime");
    });
  });

  describe("提交答案", function () {
    let surveyId: number;
    let endTime: number;

    beforeEach(async function () {
      endTime = Math.floor(Date.now() / 1000) + 3600;
      
      const questions = [
        {
          questionText: "Rate our service",
          qType: 2, // Rating
          optionCount: 5,
          options: ["1", "2", "3", "4", "5"],
        },
      ];

      const tx = await contract
        .connect(owner)
        .createSurvey("Service Rating", "Please rate our service", endTime, true, questions);
      await tx.wait();
      
      surveyId = 0;
    });

    it("应该成功提交加密答案", async function () {
      const input = instances.user1.createEncryptedInput(contract.target as string, user1.address);
      input.add8(4); // 评分 5 (索引 4)
      const encryptedInput = await input.encrypt();

      const tx = await contract
        .connect(user1)
        .submitResponse(surveyId, encryptedInput.handles, encryptedInput.inputProof);
      await tx.wait();

      const hasResponded = await contract.hasResponded(surveyId, user1.address);
      expect(hasResponded).to.be.true;

      const survey = await contract.getSurvey(surveyId);
      expect(survey.responseCount).to.equal(1);
    });

    it("应该防止重复提交", async function () {
      const input = instances.user1.createEncryptedInput(contract.target as string, user1.address);
      input.add8(3);
      const encryptedInput = await input.encrypt();

      await contract
        .connect(user1)
        .submitResponse(surveyId, encryptedInput.handles, encryptedInput.inputProof);

      // 尝试再次提交
      const input2 = instances.user1.createEncryptedInput(contract.target as string, user1.address);
      input2.add8(4);
      const encryptedInput2 = await input2.encrypt();

      await expect(
        contract.connect(user1).submitResponse(surveyId, encryptedInput2.handles, encryptedInput2.inputProof)
      ).to.be.revertedWithCustomError(contract, "AlreadyResponded");
    });

    it("应该拒绝错误数量的答案", async function () {
      const input = instances.user1.createEncryptedInput(contract.target as string, user1.address);
      input.add8(3);
      input.add8(4); // 额外的答案
      const encryptedInput = await input.encrypt();

      await expect(
        contract
          .connect(user1)
          .submitResponse(surveyId, encryptedInput.handles, encryptedInput.inputProof)
      ).to.be.revertedWithCustomError(contract, "InvalidAnswerCount");
    });
  });

  describe("查看自己的答案", function () {
    let surveyId: number;

    beforeEach(async function () {
      const endTime = Math.floor(Date.now() / 1000) + 3600;
      
      const questions = [
        {
          questionText: "Choose one",
          qType: 0, // Single
          optionCount: 3,
          options: ["A", "B", "C"],
        },
      ];

      const tx = await contract
        .connect(owner)
        .createSurvey("ABC Survey", "Choose A, B, or C", endTime, false, questions);
      await tx.wait();
      
      surveyId = 0;

      // User1 提交答案
      const input = instances.user1.createEncryptedInput(contract.target as string, user1.address);
      input.add8(1); // 选择 B (索引 1)
      const encryptedInput = await input.encrypt();

      await contract
        .connect(user1)
        .submitResponse(surveyId, encryptedInput.handles, encryptedInput.inputProof);
    });

    it("应该允许用户查看自己的答案", async function () {
      // 授权
      const tx = await contract.connect(user1).allowUserViewOwnAnswer(surveyId, 0);
      await tx.wait();

      // 读取加密答案
      const encryptedAnswer = await contract.getEncryptedAnswer(surveyId, 0, user1.address);

      // 解密
      const decryptedAnswer = await instances.user1.decrypt(contract.target as string, encryptedAnswer);
      expect(decryptedAnswer).to.equal(1n); // 选择了 B (索引 1)
    });

    it("非参与者不能授权查看", async function () {
      await expect(
        contract.connect(user2).allowUserViewOwnAnswer(surveyId, 0)
      ).to.be.revertedWithCustomError(contract, "NotRespondent");
    });
  });

  describe("最终化统计", function () {
    let surveyId: number;
    let endTime: number;

    beforeEach(async function () {
      endTime = Math.floor(Date.now() / 1000) + 2; // 2秒后结束
      
      const questions = [
        {
          questionText: "Pick a number",
          qType: 0, // Single
          optionCount: 3,
          options: ["One", "Two", "Three"],
        },
      ];

      const tx = await contract
        .connect(owner)
        .createSurvey("Number Survey", "Pick your favorite number", endTime, true, questions);
      await tx.wait();
      
      surveyId = 0;

      // User1 选择 0 (One)
      const input1 = instances.user1.createEncryptedInput(contract.target as string, user1.address);
      input1.add8(0);
      const encrypted1 = await input1.encrypt();
      await contract.connect(user1).submitResponse(surveyId, [encrypted1.handles[0]], encrypted1.inputProof);

      // User2 选择 1 (Two)
      const input2 = instances.user2.createEncryptedInput(contract.target as string, user2.address);
      input2.add8(1);
      const encrypted2 = await input2.encrypt();
      await contract.connect(user2).submitResponse(surveyId, [encrypted2.handles[0]], encrypted2.inputProof);

      // Owner 也参与，选择 0 (One)
      const input3 = instances.alice.createEncryptedInput(contract.target as string, owner.address);
      input3.add8(0);
      const encrypted3 = await input3.encrypt();
      await contract.connect(owner).submitResponse(surveyId, [encrypted3.handles[0]], encrypted3.inputProof);
    });

    it("应该在截止后允许创建者最终化", async function () {
      // 等待问卷结束
      await new Promise((resolve) => setTimeout(resolve, 3000));

      const tx = await contract.connect(owner).finalizeSurvey(surveyId);
      await tx.wait();

      const survey = await contract.getSurvey(surveyId);
      expect(survey.finalized).to.be.true;
    });

    it("应该拒绝非创建者最终化", async function () {
      await new Promise((resolve) => setTimeout(resolve, 3000));

      await expect(
        contract.connect(user1).finalizeSurvey(surveyId)
      ).to.be.revertedWithCustomError(contract, "NotCreator");
    });

    it("应该拒绝在截止前最终化", async function () {
      await expect(
        contract.connect(owner).finalizeSurvey(surveyId)
      ).to.be.revertedWithCustomError(contract, "NotEnded");
    });

    it("创建者应该能解密统计结果", async function () {
      // 等待问卷结束
      await new Promise((resolve) => setTimeout(resolve, 3000));

      // 最终化
      await contract.connect(owner).finalizeSurvey(surveyId);

      // 授权访问结果
      await contract.connect(owner).allowResultAccess(surveyId, 0);

      // 获取并解密选项 0 的计数 (应该是 2)
      const encryptedCount0 = await contract.getEncryptedResult(surveyId, 0, 0);
      const count0 = await instances.alice.decrypt(contract.target as string, encryptedCount0);
      expect(count0).to.equal(2n);

      // 获取并解密选项 1 的计数 (应该是 1)
      const encryptedCount1 = await contract.getEncryptedResult(surveyId, 0, 1);
      const count1 = await instances.alice.decrypt(contract.target as string, encryptedCount1);
      expect(count1).to.equal(1n);

      // 获取并解密选项 2 的计数 (应该是 0)
      const encryptedCount2 = await contract.getEncryptedResult(surveyId, 0, 2);
      const count2 = await instances.alice.decrypt(contract.target as string, encryptedCount2);
      expect(count2).to.equal(0n);
    });
  });
});

