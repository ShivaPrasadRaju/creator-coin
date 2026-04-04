// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/// @title CreatorCoin
/// @notice A simple contract that lets users buy "Creator Coins" with ETH.
///         1 ETH = 1000 Creator Coins (for simplicity).
contract CreatorCoin {
    // ── State ──────────────────────────────────────────────────────────
    string public name = "CreatorCoin";
    string public symbol = "CC";
    uint256 public rate = 1000; // coins per 1 ETH
    address public owner;

    // Each address → how many coins they hold
    mapping(address => uint256) public balances;

    // ── Events ─────────────────────────────────────────────────────────
    event CoinsPurchased(address indexed buyer, uint256 ethSpent, uint256 coinsReceived);

    // ── Constructor ────────────────────────────────────────────────────
    constructor() {
        owner = msg.sender; // deployer becomes the owner
    }

    // ── Core functions ─────────────────────────────────────────────────

    /// @notice Buy Creator Coins by sending ETH to this function.
    function buyCoin() public payable {
        require(msg.value > 0, "Send some ETH to buy coins");

        uint256 coinsToMint = msg.value * rate;
        balances[msg.sender] += coinsToMint;

        emit CoinsPurchased(msg.sender, msg.value, coinsToMint);
    }

    /// @notice Check how many coins an address owns.
    /// @param _account The address to query.
    /// @return The coin balance of the address.
    function getBalance(address _account) public view returns (uint256) {
        return balances[_account];
    }

    /// @notice Let the owner withdraw all ETH stored in the contract.
    function withdraw() public {
        require(msg.sender == owner, "Only the owner can withdraw");
        payable(owner).transfer(address(this).balance);
    }

    /// @notice Fallback: buying coins by sending ETH directly to the contract.
    receive() external payable {
        buyCoin();
    }
}
