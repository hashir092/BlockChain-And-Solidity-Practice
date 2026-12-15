// SPDX-License-Identifier: GPL-3.0
pragma solidity >=0.8.2 <0.9.0;

contract Dework{
    uint connectFee = 100; // by default uint = uint256
    // uint8 connectFee = 100; // 0 to 255
    // uint16 connectFee = 100; // 0 to 65,535
    // uint32 connectFee = 100; // 0 to 4,294,967,295
    bool isHired = true;

    function registerFreelancerProfile() public pure {
        int freelancerId = 10;
    }

    function getNumberOfRegisteredFreelancers() public view {
        uint fee = connectFee;
    }

    function updateHourlyRate() public {
        isHired = true;
    }   

    function GetFreelancerProfile() public pure returns(uint16){
        uint16 freelanceId = 10;
        return freelanceId;
    }

}

// uint sirf positive integer hi hold kerta