// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import {VRFConsumerBaseV2} from "@chainlink/contracts/src/v0.8/dev/VRFConsumerBaseV2.sol";
import {VRFCoordinatorV2Interface} from "@chainlink/contracts/src/v0.8/interfaces/VRFCoordinatorV2Interface.sol";

/**
 * @title Lottery Contract
 * @author BootCamp Student
 * @notice Ek decentralized lottery contract jo Chainlink VRF se random winner choose karta hai
 * @dev Chainlink VRF V2 use karta hai verifiable randomness ke liye
 */
contract Lottery is VRFConsumerBaseV2 {
    /* ========== ERRORS ========== */
    error Lottery__NotEnoughEthSent();
    error Lottery__TransferFailed();
    error Lottery__LotteryNotOpen();
    error Lottery__UpkeepNotNeeded(uint256 balance, uint256 playersCount, uint256 lotteryState);

    /* ========== TYPE DECLARATIONS ========== */
    enum LotteryState {
        OPEN,       // 0
        CALCULATING // 1
    }

    /* ========== STATE VARIABLES ========== */
    // Chainlink VRF Constants
    uint16 private constant REQUEST_CONFIRMATIONS = 3;
    uint32 private constant NUM_WORDS = 1;

    // Lottery Variables
    uint256 private immutable i_entranceFee;
    uint256 private immutable i_interval;        // seconds mein lottery duration
    bytes32 private immutable i_keyHash;         // gas lane
    uint64 private immutable i_subscriptionId;
    uint32 private immutable i_callbackGasLimit;
    VRFCoordinatorV2Interface private immutable i_vrfCoordinator;

    address payable[] private s_players;
    uint256 private s_lastTimeStamp;
    address private s_recentWinner;
    LotteryState private s_lotteryState;

    /* ========== EVENTS ========== */
    event LotteryEntered(address indexed player);
    event WinnerPicked(address indexed winner);
    event RequestedLotteryWinner(uint256 indexed requestId);

    /* ========== CONSTRUCTOR ========== */
    constructor(
        address vrfCoordinator,
        uint256 entranceFee,
        uint256 interval,
        bytes32 keyHash,
        uint64 subscriptionId,
        uint32 callbackGasLimit
    ) VRFConsumerBaseV2(vrfCoordinator) {
        i_vrfCoordinator = VRFCoordinatorV2Interface(vrfCoordinator);
        i_entranceFee = entranceFee;
        i_interval = interval;
        i_keyHash = keyHash;
        i_subscriptionId = subscriptionId;
        i_callbackGasLimit = callbackGasLimit;
        s_lotteryState = LotteryState.OPEN;
        s_lastTimeStamp = block.timestamp;
    }

    /* ========== EXTERNAL FUNCTIONS ========== */

    /**
     * @notice Lottery mein enter karo ETH de kar
     */
    function enterLottery() external payable {
        if (msg.value < i_entranceFee) revert Lottery__NotEnoughEthSent();
        if (s_lotteryState != LotteryState.OPEN) revert Lottery__LotteryNotOpen();

        s_players.push(payable(msg.sender));
        emit LotteryEntered(msg.sender);
    }

    /**
     * @notice Chainlink Automation check karta hai kya winner pick karna hai
     * @dev Yeh conditions poori honi chahiye:
     * 1. Time interval guzar gaya ho
     * 2. Lottery OPEN state mein ho
     * 3. Contract mein ETH ho
     * 4. Koi player ho
     */
    function checkUpkeep(
        bytes memory /* checkData */
    ) public view returns (bool upkeepNeeded, bytes memory /* performData */) {
        bool timeHasPassed = (block.timestamp - s_lastTimeStamp) >= i_interval;
        bool isOpen = s_lotteryState == LotteryState.OPEN;
        bool hasBalance = address(this).balance > 0;
        bool hasPlayers = s_players.length > 0;

        upkeepNeeded = timeHasPassed && isOpen && hasBalance && hasPlayers;
        return (upkeepNeeded, "");
    }

    /**
     * @notice Winner pick karo — Chainlink Automation call karta hai
     */
    function performUpkeep(bytes calldata /* performData */) external {
        (bool upkeepNeeded, ) = checkUpkeep("");
        if (!upkeepNeeded) {
            revert Lottery__UpkeepNotNeeded(
                address(this).balance,
                s_players.length,
                uint256(s_lotteryState)
            );
        }

        s_lotteryState = LotteryState.CALCULATING;

        uint256 requestId = i_vrfCoordinator.requestRandomWords(
            i_keyHash,
            i_subscriptionId,
            REQUEST_CONFIRMATIONS,
            i_callbackGasLimit,
            NUM_WORDS
        );
        emit RequestedLotteryWinner(requestId);
    }

    /**
     * @notice Chainlink VRF se random number aane par winner choose karo
     */
    function fulfillRandomWords(
        uint256 /* requestId */,
        uint256[] memory randomWords
    ) internal override {
        uint256 indexOfWinner = randomWords[0] % s_players.length;
        address payable recentWinner = s_players[indexOfWinner];
        s_recentWinner = recentWinner;

        // State reset
        s_players = new address payable[](0);
        s_lotteryState = LotteryState.OPEN;
        s_lastTimeStamp = block.timestamp;

        // Prize transfer
        (bool success, ) = recentWinner.call{value: address(this).balance}("");
        if (!success) revert Lottery__TransferFailed();

        emit WinnerPicked(recentWinner);
    }

    /* ========== VIEW / PURE FUNCTIONS ========== */
    function getEntranceFee() external view returns (uint256) {
        return i_entranceFee;
    }

    function getLotteryState() external view returns (LotteryState) {
        return s_lotteryState;
    }

    function getPlayer(uint256 index) external view returns (address) {
        return s_players[index];
    }

    function getPlayersCount() external view returns (uint256) {
        return s_players.length;
    }

    function getRecentWinner() external view returns (address) {
        return s_recentWinner;
    }

    function getLastTimeStamp() external view returns (uint256) {
        return s_lastTimeStamp;
    }

    function getInterval() external view returns (uint256) {
        return i_interval;
    }
}
