// scripts/interact.js
// ------------------------------------------------------------------
// This script deploys CreatorCoin, buys some coins, and reads balances.
// Run it with:  npx hardhat run scripts/interact.js
// ------------------------------------------------------------------

import { network } from "hardhat";

async function main() {
  // 1. Connect to the network and get the ethers instance
  const connection = await network.connect();
  const { ethers } = connection;

  // 2. Get signers (default Hardhat accounts)
  const [deployer, buyer] = await ethers.getSigners();

  console.log("=".repeat(60));
  console.log("  CreatorCoin — Local Interaction Script");
  console.log("=".repeat(60));
  console.log(`\nDeployer address : ${deployer.address}`);
  console.log(`Buyer address    : ${buyer.address}\n`);

  // 3. Deploy the contract
  console.log("📦 Deploying CreatorCoin...");
  const CreatorCoin = await ethers.getContractFactory("CreatorCoin");
  const creatorCoin = await CreatorCoin.deploy();
  await creatorCoin.waitForDeployment();
  const contractAddress = await creatorCoin.getAddress();
  console.log(`✅ Contract deployed at: ${contractAddress}\n`);

  // 4. Buy coins — send 1 ETH from the buyer
  const ethAmount = ethers.parseEther("1.0");
  console.log(`💰 Buyer is purchasing coins with 1 ETH...`);
  const tx = await creatorCoin.connect(buyer).buyCoin({ value: ethAmount });
  await tx.wait();
  console.log(`✅ Transaction hash: ${tx.hash}\n`);

  // 5. Check the buyer's coin balance
  const balance = await creatorCoin.getBalance(buyer.address);
  console.log(`🪙  Buyer's CreatorCoin balance: ${balance.toString()} CC`);

  // 6. Check the contract's ETH balance
  const contractEth = await ethers.provider.getBalance(contractAddress);
  console.log(`💎 Contract ETH balance       : ${ethers.formatEther(contractEth)} ETH`);

  // 7. Buy more coins — send 0.5 ETH from the deployer
  console.log(`\n💰 Deployer purchasing coins with 0.5 ETH...`);
  const tx2 = await creatorCoin.connect(deployer).buyCoin({
    value: ethers.parseEther("0.5"),
  });
  await tx2.wait();

  const deployerBal = await creatorCoin.getBalance(deployer.address);
  console.log(`🪙  Deployer's CreatorCoin balance: ${deployerBal.toString()} CC`);

  console.log("\n" + "=".repeat(60));
  console.log("  All done! Your CreatorCoin contract is working 🎉");
  console.log("=".repeat(60));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
