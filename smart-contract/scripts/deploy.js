const { ethers } = require("hardhat");
const fs = require("fs");

async function main() {
  const CertificateRegistry = await ethers.getContractFactory("CertificateRegistry");
  const certificateRegistry = await CertificateRegistry.deploy();

  await certificateRegistry.waitForDeployment();

  console.log("CertificateRegistry deployed to:", await certificateRegistry.getAddress());
  
  // Save the contract address for frontend/backend use
  const contractInfo = {
    address: await certificateRegistry.getAddress(),
    network: network.name,
    timestamp: new Date().toISOString()
  };
  
  fs.writeFileSync(
    '../backend/contract-info.json',
    JSON.stringify(contractInfo, null, 2)
  );
  
  console.log("Contract info saved to backend/contract-info.json");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
