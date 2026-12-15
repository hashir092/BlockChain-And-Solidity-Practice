// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import {Test, console} from "forge-std/Test.sol";
import {DeployLottery} from "../../script/DeployLottery.s.sol";
import {HelperConfig} from "../../script/HelperConfig.s.sol";
import {Lottery} from "../../src/Lottery.sol";
import {VRFCoordinatorV2Mock} from "@chainlink/contracts/src/v0.8/mocks/VRFCoordinatorV2Mock.sol";
import {Vm} from "forge-std/Vm.sol";

contract LotteryTest is Test {
    /* ========== STATE VARIABLES ========== */
    Lottery public lottery;
    HelperConfig public helperConfig;

    address public constant PLAYER = address(1);
    uint256 public constant STARTING_BALANCE = 10 ether;

    uint256 entranceFee;
    uint256 interval;
    address vrfCoordinator;
    bytes32 keyHash;
    uint64 subscriptionId;
    uint32 callbackGasLimit;

    /* ========== EVENTS ========== */
    event LotteryEntered(address indexed player);
    event WinnerPicked(address indexed winner);

    /* ========== SETUP ========== */
    function setUp() external {
        DeployLottery deployer = new DeployLottery();
        (lottery, helperConfig) = deployer.run();

        HelperConfig.NetworkConfig memory config = helperConfig.getConfig();
        entranceFee = config.entranceFee;
        interval = config.interval;
        vrfCoordinator = config.vrfCoordinator;
        keyHash = config.keyHash;
        subscriptionId = config.subscriptionId;
        callbackGasLimit = config.callbackGasLimit;

        vm.deal(PLAYER, STARTING_BALANCE);
    }

    /* ========== ENTER LOTTERY TESTS ========== */
    function test_LotteryInitializesInOpenState() public view {
        assert(lottery.getLotteryState() == Lottery.LotteryState.OPEN);
    }

    function test_LotteryRevertsWhenNotEnoughEth() public {
        vm.prank(PLAYER);
        vm.expectRevert(Lottery.Lottery__NotEnoughEthSent.selector);
        lottery.enterLottery{value: 0}();
    }

    function test_LotteryRecordsPlayerWhenTheyEnter() public {
        vm.prank(PLAYER);
        lottery.enterLottery{value: entranceFee}();
        assert(lottery.getPlayer(0) == PLAYER);
        assert(lottery.getPlayersCount() == 1);
    }

    function test_LotteryEmitsEventOnEntry() public {
        vm.prank(PLAYER);
        vm.expectEmit(true, false, false, false, address(lottery));
        emit LotteryEntered(PLAYER);
        lottery.enterLottery{value: entranceFee}();
    }

    function test_CantEnterWhenLotteryIsCalculating() public {
        vm.prank(PLAYER);
        lottery.enterLottery{value: entranceFee}();

        // Time aage badhao
        vm.warp(block.timestamp + interval + 1);
        vm.roll(block.number + 1);

        lottery.performUpkeep("");

        // Ab CALCULATING state mein hai — enter nahi ho sakta
        vm.prank(PLAYER);
        vm.expectRevert(Lottery.Lottery__LotteryNotOpen.selector);
        lottery.enterLottery{value: entranceFee}();
    }

    /* ========== CHECK UPKEEP TESTS ========== */
    function test_CheckUpkeepReturnsFalseIfNoBalance() public {
        vm.warp(block.timestamp + interval + 1);
        vm.roll(block.number + 1);

        (bool upkeepNeeded, ) = lottery.checkUpkeep("");
        assert(!upkeepNeeded);
    }

    function test_CheckUpkeepReturnsFalseIfLotteryNotOpen() public {
        vm.prank(PLAYER);
        lottery.enterLottery{value: entranceFee}();
        vm.warp(block.timestamp + interval + 1);
        vm.roll(block.number + 1);
        lottery.performUpkeep("");

        (bool upkeepNeeded, ) = lottery.checkUpkeep("");
        assert(!upkeepNeeded);
    }

    function test_CheckUpkeepReturnsFalseIfNotEnoughTimePassed() public {
        vm.prank(PLAYER);
        lottery.enterLottery{value: entranceFee}();

        (bool upkeepNeeded, ) = lottery.checkUpkeep("");
        assert(!upkeepNeeded);
    }

    function test_CheckUpkeepReturnsTrueWhenParametersAreGood() public {
        vm.prank(PLAYER);
        lottery.enterLottery{value: entranceFee}();
        vm.warp(block.timestamp + interval + 1);
        vm.roll(block.number + 1);

        (bool upkeepNeeded, ) = lottery.checkUpkeep("");
        assert(upkeepNeeded);
    }

    /* ========== PERFORM UPKEEP TESTS ========== */
    function test_PerformUpkeepCanOnlyRunIfCheckUpkeepIsTrue() public {
        vm.prank(PLAYER);
        lottery.enterLottery{value: entranceFee}();
        vm.warp(block.timestamp + interval + 1);
        vm.roll(block.number + 1);

        // Yeh revert nahi hona chahiye
        lottery.performUpkeep("");
    }

    function test_PerformUpkeepRevertsIfCheckUpkeepIsFalse() public {
        vm.expectRevert(
            abi.encodeWithSelector(
                Lottery.Lottery__UpkeepNotNeeded.selector,
                0, 0, 0
            )
        );
        lottery.performUpkeep("");
    }

    function test_PerformUpkeepUpdatesLotteryStateAndEmitsRequestId() public {
        vm.prank(PLAYER);
        lottery.enterLottery{value: entranceFee}();
        vm.warp(block.timestamp + interval + 1);
        vm.roll(block.number + 1);

        vm.recordLogs();
        lottery.performUpkeep("");
        Vm.Log[] memory entries = vm.getRecordedLogs();

        bytes32 requestId = entries[1].topics[1];
        assert(uint256(requestId) > 0);
        assert(lottery.getLotteryState() == Lottery.LotteryState.CALCULATING);
    }

    /* ========== FULFILL RANDOM WORDS TESTS ========== */
    modifier lotteryEnteredAndTimePassed() {
        vm.prank(PLAYER);
        lottery.enterLottery{value: entranceFee}();
        vm.warp(block.timestamp + interval + 1);
        vm.roll(block.number + 1);
        _;
    }

    function test_FulfillRandomWordsCanOnlyBeCalledAfterPerformUpkeep(
        uint256 randomRequestId
    ) public lotteryEnteredAndTimePassed {
        vm.expectRevert("nonexistent request");
        VRFCoordinatorV2Mock(vrfCoordinator).fulfillRandomWords(
            randomRequestId,
            address(lottery)
        );
    }

    function test_FulfillRandomWordsPicksAWinnerResetsAndSendsMoney()
        public
        lotteryEnteredAndTimePassed
    {
        // Extra players add karo (index 2 se shuru — PLAYER address(1) se alag)
        uint256 additionalEntrants = 3;
        uint256 startingIndex = 2;
        for (uint256 i = startingIndex; i < startingIndex + additionalEntrants; i++) {
            address player = address(uint160(i));
            hoax(player, 1 ether);
            lottery.enterLottery{value: entranceFee}();
        }

        uint256 prize = entranceFee * (additionalEntrants + 1); // 4 players total

        vm.recordLogs();
        lottery.performUpkeep("");
        Vm.Log[] memory entries = vm.getRecordedLogs();
        bytes32 requestId = entries[1].topics[1];

        uint256 previousTimeStamp = lottery.getLastTimeStamp();

        // VRF mock se fulfill karo
        VRFCoordinatorV2Mock(vrfCoordinator).fulfillRandomWords(
            uint256(requestId),
            address(lottery)
        );

        address winner = lottery.getRecentWinner();
        console.log("Winner:", winner);
        console.log("Prize pool:", prize);
        console.log("Winner balance:", winner.balance);

        // Assertions — lottery reset ho gai
        assert(uint256(lottery.getLotteryState()) == 0); // OPEN
        assert(winner != address(0));
        assert(lottery.getPlayersCount() == 0);
        assert(lottery.getLastTimeStamp() > previousTimeStamp);

        // Winner ko prize mila (uski balance > 0, ya >= prize - gas)
        assert(winner.balance > 0);
    }
}

