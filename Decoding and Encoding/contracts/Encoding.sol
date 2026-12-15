// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract EncodingExample {

    function encodeData(
        uint256 age,
        string memory name
    ) public pure returns (bytes memory) {

        bytes memory data = abi.encode(age, name);

        return data;
    }
}