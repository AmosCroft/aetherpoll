// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {FHE, euint8, euint32, ebool, externalEuint8} from "@fhevm/solidity/lib/FHE.sol";
import {SepoliaConfig} from "@fhevm/solidity/config/ZamaConfig.sol";

/// @title AetherPoll - FHEVM 去中心化问卷调查平台
/// @notice 支持加密答案提交和统计，保护参与者隐私
/// @dev 使用 FHEVM 同态加密实现链上隐私统计
contract AetherPoll is SepoliaConfig {
    /// @notice 问题类型枚举
    enum QuestionType {
        Single,    // 单选题
        Multiple,  // 多选题（暂未完全实现）
        Rating     // 评分题 (1-5)
    }

    /// @notice 问题结构
    struct Question {
        string questionText;      // 问题文本
        QuestionType qType;       // 问题类型
        uint8 optionCount;        // 选项数量
        string[] options;         // 选项列表
    }

    /// @notice 问卷结构
    struct Survey {
        address creator;          // 创建者
        string title;             // 标题
        string description;       // 描述
        uint256 endTime;          // 截止时间
        bool publicResults;       // 是否公开结果
        uint256 responseCount;    // 参与人数
        bool finalized;           // 是否已统计
        Question[] questions;     // 问题列表
    }

    /// @notice 问卷计数器
    uint256 public surveyCounter;

    /// @notice 问卷存储
    mapping(uint256 => Survey) public surveys;

    /// @notice 用户是否已参与问卷
    mapping(uint256 => mapping(address => bool)) public hasResponded;

    /// @notice 响应者列表（用于统计）
    mapping(uint256 => address[]) private respondents;

    /// @notice 加密答案存储: surveyId => questionIndex => user => encryptedAnswer
    mapping(uint256 => mapping(uint256 => mapping(address => euint8))) private encryptedAnswers;

    /// @notice 加密统计结果: surveyId => questionIndex => optionIndex => encryptedCount
    mapping(uint256 => mapping(uint256 => euint32[])) private encryptedResults;

    /// @notice 事件：问卷创建
    event SurveyCreated(uint256 indexed surveyId, address indexed creator, string title);

    /// @notice 事件：答案提交
    event ResponseSubmitted(uint256 indexed surveyId, address indexed respondent);

    /// @notice 事件：问卷最终化
    event SurveyFinalized(uint256 indexed surveyId);

    /// @notice 事件：问卷提前结束
    event SurveyEndedEarly(uint256 indexed surveyId, uint256 newEndTime);

    /// @notice 自定义错误
    error SurveyNotFound();
    error SurveyEnded();
    error AlreadyResponded();
    error NotCreator();
    error NotEnded();
    error AlreadyFinalized();
    error InvalidAnswerCount();
    error InvalidEndTime();
    error NotRespondent();
    error Unauthorized();
    error SurveyAlreadyEnded();
    error NotFinalized();

    /// @notice 创建问卷
    /// @param title 问卷标题
    /// @param description 问卷描述
    /// @param endTime 截止时间（Unix timestamp）
    /// @param publicResults 是否公开结果
    /// @param questions 问题列表
    /// @return surveyId 问卷 ID
    function createSurvey(
        string calldata title,
        string calldata description,
        uint256 endTime,
        bool publicResults,
        Question[] calldata questions
    ) external returns (uint256 surveyId) {
        if (endTime <= block.timestamp) revert InvalidEndTime();

        surveyId = surveyCounter++;
        Survey storage survey = surveys[surveyId];

        survey.creator = msg.sender;
        survey.title = title;
        survey.description = description;
        survey.endTime = endTime;
        survey.publicResults = publicResults;
        survey.responseCount = 0;
        survey.finalized = false;

        // 复制问题列表
        for (uint256 i = 0; i < questions.length; i++) {
            survey.questions.push();
            Question storage q = survey.questions[i];
            q.questionText = questions[i].questionText;
            q.qType = questions[i].qType;
            q.optionCount = questions[i].optionCount;
            
            for (uint256 j = 0; j < questions[i].options.length; j++) {
                q.options.push(questions[i].options[j]);
            }
        }

        emit SurveyCreated(surveyId, msg.sender, title);
    }

    /// @notice 提交加密答案
    /// @param surveyId 问卷 ID
    /// @param _encryptedAnswers 加密答案句柄数组
    /// @param inputProof 输入证明
    function submitResponse(
        uint256 surveyId,
        externalEuint8[] calldata _encryptedAnswers,
        bytes calldata inputProof
    ) external {
        Survey storage survey = surveys[surveyId];
        
        if (survey.creator == address(0)) revert SurveyNotFound();
        if (block.timestamp >= survey.endTime) revert SurveyEnded();
        if (hasResponded[surveyId][msg.sender]) revert AlreadyResponded();
        if (_encryptedAnswers.length != survey.questions.length) revert InvalidAnswerCount();

        // 存储加密答案
        for (uint256 i = 0; i < _encryptedAnswers.length; i++) {
            euint8 answer = FHE.fromExternal(_encryptedAnswers[i], inputProof);
            encryptedAnswers[surveyId][i][msg.sender] = answer;
            FHE.allowThis(answer);
        }

        // 标记已参与
        hasResponded[surveyId][msg.sender] = true;
        respondents[surveyId].push(msg.sender);
        survey.responseCount++;

        emit ResponseSubmitted(surveyId, msg.sender);
    }

    /// @notice 授权用户查看自己的答案
    /// @param surveyId 问卷 ID
    /// @param questionIndex 问题索引
    function allowUserViewOwnAnswer(
        uint256 surveyId,
        uint256 questionIndex
    ) external {
        if (!hasResponded[surveyId][msg.sender]) revert NotRespondent();
        
        euint8 answer = encryptedAnswers[surveyId][questionIndex][msg.sender];
        FHE.allow(answer, msg.sender);
    }

    /// @notice 提前结束问卷（仅创建者）
    /// @param surveyId 问卷 ID
    function endSurveyEarly(uint256 surveyId) external {
        Survey storage survey = surveys[surveyId];
        
        if (survey.creator == address(0)) revert SurveyNotFound();
        if (msg.sender != survey.creator) revert NotCreator();
        if (block.timestamp >= survey.endTime) revert SurveyAlreadyEnded();
        
        // 将结束时间设置为当前时间
        survey.endTime = block.timestamp;
        
        emit SurveyEndedEarly(surveyId, block.timestamp);
    }

    /// @notice 最终化问卷统计（仅创建者可调用）
    /// @param surveyId 问卷 ID
    function finalizeSurvey(uint256 surveyId) external {
        Survey storage survey = surveys[surveyId];
        
        if (survey.creator == address(0)) revert SurveyNotFound();
        if (msg.sender != survey.creator) revert NotCreator();
        if (block.timestamp < survey.endTime) revert NotEnded();
        if (survey.finalized) revert AlreadyFinalized();

        // 对每个问题进行统计
        for (uint256 q = 0; q < survey.questions.length; q++) {
            Question storage question = survey.questions[q];
            
            if (question.qType == QuestionType.Single || question.qType == QuestionType.Rating) {
                // 初始化选项计数数组
                euint32[] memory optionCounts = new euint32[](question.optionCount);
                
                for (uint8 i = 0; i < question.optionCount; i++) {
                    optionCounts[i] = FHE.asEuint32(0);
                }
                
                // 遍历所有响应者并累加
                address[] storage responders = respondents[surveyId];
                for (uint256 r = 0; r < responders.length; r++) {
                    address respondent = responders[r];
                    euint8 answer = encryptedAnswers[surveyId][q][respondent];
                    
                    // 对每个选项检查是否匹配
                    for (uint8 i = 0; i < question.optionCount; i++) {
                        ebool matches = FHE.eq(answer, FHE.asEuint8(i));
                        euint32 increment = FHE.select(matches, FHE.asEuint32(1), FHE.asEuint32(0));
                        optionCounts[i] = FHE.add(optionCounts[i], increment);
                    }
                }
                
                // 存储并授权统计结果
                for (uint8 i = 0; i < question.optionCount; i++) {
                    // 先授权给合约自己，才能存储到 storage
                    FHE.allowThis(optionCounts[i]);
                    encryptedResults[surveyId][q].push(optionCounts[i]);
                }
            }
        }
        
        survey.finalized = true;
        emit SurveyFinalized(surveyId);
    }

    /// @notice 获取问卷基本信息
    /// @param surveyId 问卷 ID
    function getSurvey(uint256 surveyId) external view returns (
        address creator,
        string memory title,
        string memory description,
        uint256 endTime,
        bool publicResults,
        uint256 responseCount,
        bool finalized,
        uint256 questionCount
    ) {
        Survey storage survey = surveys[surveyId];
        return (
            survey.creator,
            survey.title,
            survey.description,
            survey.endTime,
            survey.publicResults,
            survey.responseCount,
            survey.finalized,
            survey.questions.length
        );
    }

    /// @notice 获取问题信息
    /// @param surveyId 问卷 ID
    /// @param questionIndex 问题索引
    function getQuestion(uint256 surveyId, uint256 questionIndex) external view returns (
        string memory questionText,
        QuestionType qType,
        uint8 optionCount,
        string[] memory options
    ) {
        Question storage q = surveys[surveyId].questions[questionIndex];
        return (q.questionText, q.qType, q.optionCount, q.options);
    }

    /// @notice 获取加密答案（需提前授权）
    /// @param surveyId 问卷 ID
    /// @param questionIndex 问题索引
    /// @param respondent 响应者地址
    function getEncryptedAnswer(
        uint256 surveyId,
        uint256 questionIndex,
        address respondent
    ) external view returns (euint8) {
        return encryptedAnswers[surveyId][questionIndex][respondent];
    }

    /// @notice 授权创建者或公众查看统计结果
    /// @param surveyId 问卷 ID
    /// @param questionIndex 问题索引
    function allowResultAccess(
        uint256 surveyId,
        uint256 questionIndex
    ) external {
        Survey storage survey = surveys[surveyId];
        if (!survey.finalized) revert NotFinalized();
        
        // 仅创建者或（公开结果时）任何人可授权
        if (msg.sender != survey.creator && !survey.publicResults) {
            revert Unauthorized();
        }
        
        // 授权所有选项的结果
        for (uint256 i = 0; i < encryptedResults[surveyId][questionIndex].length; i++) {
            FHE.allow(encryptedResults[surveyId][questionIndex][i], msg.sender);
        }
    }

    /// @notice 批量授权：一次性授权所有问题的统计结果
    /// @param surveyId 问卷 ID
    function allowAllResultAccess(uint256 surveyId) external {
        Survey storage survey = surveys[surveyId];
        if (!survey.finalized) revert NotFinalized();
        
        // 仅创建者或（公开结果时）任何人可授权
        if (msg.sender != survey.creator && !survey.publicResults) {
            revert Unauthorized();
        }
        
        // 遍历所有问题，授权所有选项的结果
        for (uint256 q = 0; q < survey.questions.length; q++) {
            for (uint256 i = 0; i < encryptedResults[surveyId][q].length; i++) {
                FHE.allow(encryptedResults[surveyId][q][i], msg.sender);
            }
        }
    }

    /// @notice 获取加密统计结果（需提前授权）
    /// @param surveyId 问卷 ID
    /// @param questionIndex 问题索引
    /// @param optionIndex 选项索引
    function getEncryptedResult(
        uint256 surveyId,
        uint256 questionIndex,
        uint256 optionIndex
    ) external view returns (euint32) {
        Survey storage survey = surveys[surveyId];
        if (!survey.finalized) revert AlreadyFinalized();
        
        return encryptedResults[surveyId][questionIndex][optionIndex];
    }

    /// @notice 获取响应者数量
    /// @param surveyId 问卷 ID
    function getRespondentCount(uint256 surveyId) external view returns (uint256) {
        return respondents[surveyId].length;
    }
}

