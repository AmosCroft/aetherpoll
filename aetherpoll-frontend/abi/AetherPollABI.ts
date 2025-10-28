/*
 * This file is auto-generated.
 * Command: 'npm run genabi'
 * DO NOT EDIT MANUALLY
 */

export const AetherPollABI = {
  "abi": [
    {
      "inputs": [],
      "name": "AlreadyFinalized",
      "type": "error"
    },
    {
      "inputs": [],
      "name": "AlreadyResponded",
      "type": "error"
    },
    {
      "inputs": [],
      "name": "InvalidAnswerCount",
      "type": "error"
    },
    {
      "inputs": [],
      "name": "InvalidEndTime",
      "type": "error"
    },
    {
      "inputs": [],
      "name": "NotCreator",
      "type": "error"
    },
    {
      "inputs": [],
      "name": "NotEnded",
      "type": "error"
    },
    {
      "inputs": [],
      "name": "NotFinalized",
      "type": "error"
    },
    {
      "inputs": [],
      "name": "NotRespondent",
      "type": "error"
    },
    {
      "inputs": [],
      "name": "SurveyAlreadyEnded",
      "type": "error"
    },
    {
      "inputs": [],
      "name": "SurveyEnded",
      "type": "error"
    },
    {
      "inputs": [],
      "name": "SurveyNotFound",
      "type": "error"
    },
    {
      "inputs": [],
      "name": "Unauthorized",
      "type": "error"
    },
    {
      "anonymous": false,
      "inputs": [
        {
          "indexed": true,
          "internalType": "uint256",
          "name": "surveyId",
          "type": "uint256"
        },
        {
          "indexed": true,
          "internalType": "address",
          "name": "respondent",
          "type": "address"
        }
      ],
      "name": "ResponseSubmitted",
      "type": "event"
    },
    {
      "anonymous": false,
      "inputs": [
        {
          "indexed": true,
          "internalType": "uint256",
          "name": "surveyId",
          "type": "uint256"
        },
        {
          "indexed": true,
          "internalType": "address",
          "name": "creator",
          "type": "address"
        },
        {
          "indexed": false,
          "internalType": "string",
          "name": "title",
          "type": "string"
        }
      ],
      "name": "SurveyCreated",
      "type": "event"
    },
    {
      "anonymous": false,
      "inputs": [
        {
          "indexed": true,
          "internalType": "uint256",
          "name": "surveyId",
          "type": "uint256"
        },
        {
          "indexed": false,
          "internalType": "uint256",
          "name": "newEndTime",
          "type": "uint256"
        }
      ],
      "name": "SurveyEndedEarly",
      "type": "event"
    },
    {
      "anonymous": false,
      "inputs": [
        {
          "indexed": true,
          "internalType": "uint256",
          "name": "surveyId",
          "type": "uint256"
        }
      ],
      "name": "SurveyFinalized",
      "type": "event"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "surveyId",
          "type": "uint256"
        }
      ],
      "name": "allowAllResultAccess",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "surveyId",
          "type": "uint256"
        },
        {
          "internalType": "uint256",
          "name": "questionIndex",
          "type": "uint256"
        }
      ],
      "name": "allowResultAccess",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "surveyId",
          "type": "uint256"
        },
        {
          "internalType": "uint256",
          "name": "questionIndex",
          "type": "uint256"
        }
      ],
      "name": "allowUserViewOwnAnswer",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "string",
          "name": "title",
          "type": "string"
        },
        {
          "internalType": "string",
          "name": "description",
          "type": "string"
        },
        {
          "internalType": "uint256",
          "name": "endTime",
          "type": "uint256"
        },
        {
          "internalType": "bool",
          "name": "publicResults",
          "type": "bool"
        },
        {
          "components": [
            {
              "internalType": "string",
              "name": "questionText",
              "type": "string"
            },
            {
              "internalType": "enum AetherPoll.QuestionType",
              "name": "qType",
              "type": "uint8"
            },
            {
              "internalType": "uint8",
              "name": "optionCount",
              "type": "uint8"
            },
            {
              "internalType": "string[]",
              "name": "options",
              "type": "string[]"
            }
          ],
          "internalType": "struct AetherPoll.Question[]",
          "name": "questions",
          "type": "tuple[]"
        }
      ],
      "name": "createSurvey",
      "outputs": [
        {
          "internalType": "uint256",
          "name": "surveyId",
          "type": "uint256"
        }
      ],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "surveyId",
          "type": "uint256"
        }
      ],
      "name": "endSurveyEarly",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "surveyId",
          "type": "uint256"
        }
      ],
      "name": "finalizeSurvey",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "surveyId",
          "type": "uint256"
        },
        {
          "internalType": "uint256",
          "name": "questionIndex",
          "type": "uint256"
        },
        {
          "internalType": "address",
          "name": "respondent",
          "type": "address"
        }
      ],
      "name": "getEncryptedAnswer",
      "outputs": [
        {
          "internalType": "euint8",
          "name": "",
          "type": "bytes32"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "surveyId",
          "type": "uint256"
        },
        {
          "internalType": "uint256",
          "name": "questionIndex",
          "type": "uint256"
        },
        {
          "internalType": "uint256",
          "name": "optionIndex",
          "type": "uint256"
        }
      ],
      "name": "getEncryptedResult",
      "outputs": [
        {
          "internalType": "euint32",
          "name": "",
          "type": "bytes32"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "surveyId",
          "type": "uint256"
        },
        {
          "internalType": "uint256",
          "name": "questionIndex",
          "type": "uint256"
        }
      ],
      "name": "getQuestion",
      "outputs": [
        {
          "internalType": "string",
          "name": "questionText",
          "type": "string"
        },
        {
          "internalType": "enum AetherPoll.QuestionType",
          "name": "qType",
          "type": "uint8"
        },
        {
          "internalType": "uint8",
          "name": "optionCount",
          "type": "uint8"
        },
        {
          "internalType": "string[]",
          "name": "options",
          "type": "string[]"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "surveyId",
          "type": "uint256"
        }
      ],
      "name": "getRespondentCount",
      "outputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "surveyId",
          "type": "uint256"
        }
      ],
      "name": "getSurvey",
      "outputs": [
        {
          "internalType": "address",
          "name": "creator",
          "type": "address"
        },
        {
          "internalType": "string",
          "name": "title",
          "type": "string"
        },
        {
          "internalType": "string",
          "name": "description",
          "type": "string"
        },
        {
          "internalType": "uint256",
          "name": "endTime",
          "type": "uint256"
        },
        {
          "internalType": "bool",
          "name": "publicResults",
          "type": "bool"
        },
        {
          "internalType": "uint256",
          "name": "responseCount",
          "type": "uint256"
        },
        {
          "internalType": "bool",
          "name": "finalized",
          "type": "bool"
        },
        {
          "internalType": "uint256",
          "name": "questionCount",
          "type": "uint256"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        },
        {
          "internalType": "address",
          "name": "",
          "type": "address"
        }
      ],
      "name": "hasResponded",
      "outputs": [
        {
          "internalType": "bool",
          "name": "",
          "type": "bool"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "protocolId",
      "outputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "stateMutability": "pure",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "surveyId",
          "type": "uint256"
        },
        {
          "internalType": "externalEuint8[]",
          "name": "_encryptedAnswers",
          "type": "bytes32[]"
        },
        {
          "internalType": "bytes",
          "name": "inputProof",
          "type": "bytes"
        }
      ],
      "name": "submitResponse",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "surveyCounter",
      "outputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "name": "surveys",
      "outputs": [
        {
          "internalType": "address",
          "name": "creator",
          "type": "address"
        },
        {
          "internalType": "string",
          "name": "title",
          "type": "string"
        },
        {
          "internalType": "string",
          "name": "description",
          "type": "string"
        },
        {
          "internalType": "uint256",
          "name": "endTime",
          "type": "uint256"
        },
        {
          "internalType": "bool",
          "name": "publicResults",
          "type": "bool"
        },
        {
          "internalType": "uint256",
          "name": "responseCount",
          "type": "uint256"
        },
        {
          "internalType": "bool",
          "name": "finalized",
          "type": "bool"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    }
  ]
} as const;
