// SPDX-License-Identifier: GPL-3.0
pragma solidity >=0.8.2 <0.9.0;

import { FreelancerProfile } from "./types/DeworkTypes.sol";

contract Dework{
    FreelancerProfile[] freelancerProfiles;
    uint connectFee = 100; // by default uint = uint256
    // uint8 connectFee = 100; // 0 to 255
    // uint16 connectFee = 100; // 0 to 65,535
    // uint32 connectFee = 100; // 0 to 4,294,967,295
    bool isHired = true;
    uint public hourlyRate = 10;
    //There is no concept of null and nan is solidity
    address public initialOwner;//by default address value 0x0000...0
    uint unitInitialDefaultValue; //0
    string stringInitialDefaultValue; //""
    bool boolInitialDefaultValue; //false

    constructor(address _initialOwner){
        initialOwner = _initialOwner;
    }

    function getNumberOfRegisteredFreelancers() public view returns (uint){
        return freelancerProfiles.length;
    }

    function registerFreelancerProfile(
        string calldata name,
        uint8 yearsOfExperience,
        uint hourlyRateWei
    ) public view {
        uint freelancerId = getNumberOfRegisteredFreelancers();
        FreelancerProfile freelancerProfile = FreelancerProfile({
            id: freelancerId,
            name:name,
            wallet:msg.sender,
            experienceYears:yearsOfExperience,
            isAvailableHire:true,
            hourlyRateWei:yearsOfExperience
        });
    }

    // function getNumberOfRegisteredFreelancers() public view {

    // }

    function updateHourlyRate(uint256 _hourlyRate) public {
        hourlyRate = _hourlyRate;
    }   

    function getHourlyRate() public view returns(uint) {
        return hourlyRate;
    }

    // function GetFreelancerProfile() public pure returns(uint16){

    // }

}

// uint sirf positive integer hi hold kerta