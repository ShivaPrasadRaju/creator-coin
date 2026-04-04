// Hardhat Ignition module for deploying CreatorCoin
import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

const CreatorCoinModule = buildModule("CreatorCoinModule", (m) => {
  // Deploy the CreatorCoin contract (no constructor args needed)
  const creatorCoin = m.contract("CreatorCoin");

  return { creatorCoin };
});

export default CreatorCoinModule;
