// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract DecodingExample {

    function decodeData(
        bytes memory data
    ) public pure returns (uint256, string memory) {

    (uint256 age, string memory name) = abi.decode(data, (uint256, string));

        return (age, name);
    }
}