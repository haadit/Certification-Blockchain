const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("CertificateRegistry", function () {
  let certificateRegistry;
  let owner;
  let issuer;
  let student;

  beforeEach(async function () {
    [owner, issuer, student] = await ethers.getSigners();
    
    const CertificateRegistry = await ethers.getContractFactory("CertificateRegistry");
    certificateRegistry = await CertificateRegistry.deploy();
    await certificateRegistry.waitForDeployment();
  });

  describe("Deployment", function () {
    it("Should set the right owner", async function () {
      expect(await certificateRegistry.owner()).to.equal(owner.address);
    });

    it("Should authorize the owner as issuer", async function () {
      expect(await certificateRegistry.authorizedIssuers(owner.address)).to.be.true;
    });
  });

  describe("Issuer Authorization", function () {
    it("Should allow owner to authorize new issuer", async function () {
      await certificateRegistry.authorizeIssuer(issuer.address);
      expect(await certificateRegistry.authorizedIssuers(issuer.address)).to.be.true;
    });

    it("Should not allow non-owner to authorize issuer", async function () {
      await expect(
        certificateRegistry.connect(issuer).authorizeIssuer(student.address)
      ).to.be.revertedWith("Only owner can perform this action");
    });
  });

  describe("Certificate Issuance", function () {
    beforeEach(async function () {
      await certificateRegistry.authorizeIssuer(issuer.address);
    });

    it("Should allow authorized issuer to issue certificate", async function () {
      const tx = await certificateRegistry.connect(issuer).issueCertificate(
        "John Doe",
        "Computer Science",
        "MIT",
        "QmTestHash123"
      );
      
      await expect(tx)
        .to.emit(certificateRegistry, "CertificateIssued");
    });

    it("Should not allow unauthorized issuer to issue certificate", async function () {
      await expect(
        certificateRegistry.connect(student).issueCertificate(
          "John Doe",
          "Computer Science",
          "MIT",
          "QmTestHash123"
        )
      ).to.be.revertedWith("Not an authorized issuer");
    });
  });

  describe("Certificate Verification", function () {
    let certId;

    beforeEach(async function () {
      await certificateRegistry.authorizeIssuer(issuer.address);
      const tx = await certificateRegistry.connect(issuer).issueCertificate(
        "John Doe",
        "Computer Science",
        "MIT",
        "QmTestHash123"
      );
      const receipt = await tx.wait();
      certId = receipt.logs[0].args.certId;
    });

    it("Should verify valid certificate", async function () {
      const cert = await certificateRegistry.verifyCertificate(certId);
      expect(cert.studentName).to.equal("John Doe");
      expect(cert.course).to.equal("Computer Science");
      expect(cert.institution).to.equal("MIT");
      expect(cert.isValid).to.be.true;
    });

    it("Should return correct certificate status", async function () {
      expect(await certificateRegistry.getCertificateStatus(certId)).to.be.true;
    });
  });

  describe("Certificate Revocation", function () {
    let certId;

    beforeEach(async function () {
      await certificateRegistry.authorizeIssuer(issuer.address);
      const tx = await certificateRegistry.connect(issuer).issueCertificate(
        "John Doe",
        "Computer Science",
        "MIT",
        "QmTestHash123"
      );
      const receipt = await tx.wait();
      certId = receipt.logs[0].args.certId;
    });

    it("Should allow issuer to revoke their certificate", async function () {
      await expect(certificateRegistry.connect(issuer).revokeCertificate(certId))
        .to.emit(certificateRegistry, "CertificateRevoked")
        .withArgs(certId);
      
      expect(await certificateRegistry.getCertificateStatus(certId)).to.be.false;
    });

    it("Should allow owner to revoke any certificate", async function () {
      await expect(certificateRegistry.connect(owner).revokeCertificate(certId))
        .to.emit(certificateRegistry, "CertificateRevoked")
        .withArgs(certId);
    });

    it("Should not allow unauthorized user to revoke certificate", async function () {
      await expect(
        certificateRegistry.connect(student).revokeCertificate(certId)
      ).to.be.revertedWith("Not an authorized issuer");
    });
  });
});
