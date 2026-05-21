const { ethers } = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying with:", deployer.address);

  const Ration = await ethers.getContractFactory("Ration");
  const ration = await Ration.deploy();
  await ration.waitForDeployment();

  const address = await ration.getAddress();
  console.log("Ration deployed to:", address);

  // Save address + ABI to backend and frontend
  const artifact = require("../artifacts/contracts/Ration.sol/Ration.json");

  const deployData = {
    address,
    abi: artifact.abi
  };

  const backendPath = path.join(__dirname, "../backend/contract.json");
  const frontendPath = path.join(__dirname, "../frontend/src/contract.json");

  fs.writeFileSync(backendPath, JSON.stringify(deployData, null, 2));
  fs.writeFileSync(frontendPath, JSON.stringify(deployData, null, 2));

  console.log("Contract info saved to backend and frontend.");

  // Print test accounts
  const signers = await ethers.getSigners();
  console.log("\n--- Test Accounts ---");
  for (let i = 0; i < 5; i++) {
    console.log(`Account ${i}: ${signers[i].address}`);
  }
  console.log("Account 0 is ADMIN");
  console.log("Use Account 1-2 as Shops, Account 3-4 as Beneficiaries");
}

main().catch((e) => { console.error(e); process.exit(1); });
