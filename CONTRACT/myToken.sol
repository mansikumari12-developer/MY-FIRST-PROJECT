// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract EtherBloom is ERC20, Ownable {
    constructor(uint256 initialSupply) ERC20("EtherBloom", "ETB") Ownable(msg.sender) {
        _mint(msg.sender, initialSupply * (10 ** decimals())); 
    }

    function mint(address to, uint256 amount) public onlyOwner {
        _mint(to, amount);
    }

    function burn(uint256 amount) public {
        _burn(msg.sender, amount);
    }
}
