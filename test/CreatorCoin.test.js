import { expect } from "chai";
import { network } from "hardhat";

describe("CreatorCoin", function () {
  let creatorCoin, owner, buyer, ethers;

  // Deploy a fresh contract before each test
  beforeEach(async function () {
    const connection = await network.connect();
    ethers = connection.ethers;

    [owner, buyer] = await ethers.getSigners();
    const CreatorCoin = await ethers.getContractFactory("CreatorCoin");
    creatorCoin = await CreatorCoin.deploy();
    await creatorCoin.waitForDeployment();
  });

  // ─── Deployment ───────────────────────────────────────────────────
  describe("Deployment", function () {
    it("should set the deployer as owner", async function () {
      expect(await creatorCoin.owner()).to.equal(owner.address);
    });

    it("should have correct name and symbol", async function () {
      expect(await creatorCoin.name()).to.equal("CreatorCoin");
      expect(await creatorCoin.symbol()).to.equal("CC");
    });

    it("should have a rate of 1000", async function () {
      expect(await creatorCoin.rate()).to.equal(1000);
    });
  });

  // ─── Buying coins ────────────────────────────────────────────────
  describe("buyCoin", function () {
    it("should mint coins when ETH is sent", async function () {
      const ethAmount = ethers.parseEther("1.0");
      await creatorCoin.connect(buyer).buyCoin({ value: ethAmount });

      // 1 ETH × 1000 = 1000 coins  (but in wei: 1e18 × 1000 = 1e21)
      const balance = await creatorCoin.getBalance(buyer.address);
      expect(balance).to.equal(ethAmount * 1000n);
    });

    it("should reject zero-ETH purchases", async function () {
      await expect(
        creatorCoin.connect(buyer).buyCoin({ value: 0 })
      ).to.be.revertedWith("Send some ETH to buy coins");
    });

    it("should emit CoinsPurchased event", async function () {
      const ethAmount = ethers.parseEther("0.5");
      await expect(creatorCoin.connect(buyer).buyCoin({ value: ethAmount }))
        .to.emit(creatorCoin, "CoinsPurchased")
        .withArgs(buyer.address, ethAmount, ethAmount * 1000n);
    });

    it("should accumulate multiple purchases", async function () {
      const eth1 = ethers.parseEther("1.0");
      const eth2 = ethers.parseEther("2.0");

      await creatorCoin.connect(buyer).buyCoin({ value: eth1 });
      await creatorCoin.connect(buyer).buyCoin({ value: eth2 });

      const balance = await creatorCoin.getBalance(buyer.address);
      expect(balance).to.equal((eth1 + eth2) * 1000n);
    });
  });

  // ─── Withdraw ────────────────────────────────────────────────────
  describe("withdraw", function () {
    it("should let the owner withdraw ETH", async function () {
      // Buyer sends 2 ETH
      await creatorCoin.connect(buyer).buyCoin({
        value: ethers.parseEther("2.0"),
      });

      const ownerBefore = await ethers.provider.getBalance(owner.address);
      const tx = await creatorCoin.connect(owner).withdraw();
      const receipt = await tx.wait();
      const gas = receipt.gasUsed * receipt.gasPrice;
      const ownerAfter = await ethers.provider.getBalance(owner.address);

      // Owner should have gained ~2 ETH (minus gas)
      expect(ownerAfter + gas - ownerBefore).to.equal(
        ethers.parseEther("2.0")
      );
    });

    it("should reject non-owner withdrawals", async function () {
      await expect(
        creatorCoin.connect(buyer).withdraw()
      ).to.be.revertedWith("Only the owner can withdraw");
    });
  });

  // ─── Receive fallback ────────────────────────────────────────────
  describe("receive()", function () {
    it("should buy coins when ETH is sent directly", async function () {
      const ethAmount = ethers.parseEther("0.1");
      const contractAddress = await creatorCoin.getAddress();

      await buyer.sendTransaction({ to: contractAddress, value: ethAmount });

      const balance = await creatorCoin.getBalance(buyer.address);
      expect(balance).to.equal(ethAmount * 1000n);
    });
  });
});
