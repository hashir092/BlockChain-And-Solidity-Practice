// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import {Script, console} from "forge-std/Script.sol";
import {Lottery} from "../src/Lottery.sol";
import {HelperConfig} from "./HelperConfig.s.sol";
import {CreateSubscription, FundSubscription, AddConsumer} from "./Interactions.s.sol";

/**
 * @title DeployLottery
 * @notice Lottery contract deploy karta hai — Sepolia ya Anvil dono par kaam karta hai
 */
contract DeployLottery is Script {
    function run() external returns (Lottery, HelperConfig) {
        HelperConfig helperConfig = new HelperConfig();
        HelperConfig.NetworkConfig memory config = helperConfig.getConfig();

        // Agar subscription nahi hai to banao aur fund karo
        if (config.subscriptionId == 0) {
            CreateSubscription createSubscription = new CreateSubscription();
            (config.subscriptionId, config.vrfCoordinator) = createSubscription
                .createSubscription(config.vrfCoordinator);

            FundSubscription fundSubscription = new FundSubscription();
            fundSubscription.fundSubscription(
                config.vrfCoordinator,
                config.subscriptionId,
                config.link
            );
        }

        vm.startBroadcast();
        Lottery lottery = new Lottery(
            config.vrfCoordinator,
            config.entranceFee,
            config.interval,
            config.keyHash,
            config.subscriptionId,
            config.callbackGasLimit
        );
        vm.stopBroadcast();

        // Consumer add karo subscription mein
        AddConsumer addConsumer = new AddConsumer();
        addConsumer.addConsumer(
            address(lottery),
            config.vrfCoordinator,
            config.subscriptionId
        );

        console.log("=== Lottery Deployed! ===");
        console.log("Address:      ", address(lottery));
        console.log("Entrance Fee: ", config.entranceFee, "wei (0.01 ETH)");
        console.log("Interval:     ", config.interval, "seconds");
        console.log("Chain ID:     ", block.chainid);

        return (lottery, helperConfig);
    }
}
