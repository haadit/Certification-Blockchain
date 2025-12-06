const { ethers } = require('ethers');
const fs = require('fs');
const path = require('path');

// Load contract info
let contractInfo = {};
try {
  const contractPath = path.join(__dirname, '../contract-info.json');
  if (fs.existsSync(contractPath)) {
    contractInfo = JSON.parse(fs.readFileSync(contractPath, 'utf8'));
  }
} catch (error) {
  console.warn('Contract info not found, using default values');
}

// Contract ABI (simplified version)
const contractABI = [
  "function issueCertificate(string memory _studentName, string memory _course, string memory _institution, string memory _ipfsHash) public returns (bytes32)",
  "function revokeCertificate(bytes32 _certId) public",
  "function verifyCertificate(bytes32 _certId) public view returns (tuple(string studentName, string course, string institution, string ipfsHash, uint256 issueDate, bool isValid, address issuer))",
  "function getCertificateStatus(bytes32 _certId) public view returns (bool)",
  "function authorizeIssuer(address _issuer) public",
  "function deauthorizeIssuer(address _issuer) public",
  "function authorizedIssuers(address) public view returns (bool)",
  "function owner() public view returns (address)",
  "event CertificateIssued(bytes32 indexed certId, string studentName, string institution)",
  "event CertificateRevoked(bytes32 indexed certId)"
];

class BlockchainService {
  constructor() {
    this.provider = null;
    this.wallet = null;
    this.contract = null;
    this.contractAddress = null;
    this.initialized = false;
  }

  initialize() {
    if (this.initialized) return;

    try {
      if (!process.env.PRIVATE_KEY) {
        throw new Error('PRIVATE_KEY environment variable is not set');
      }
      
      if (!process.env.RPC_URL) {
        throw new Error('RPC_URL environment variable is not set');
      }

      // Validate private key format
      if (!process.env.PRIVATE_KEY.startsWith('0x')) {
        throw new Error('PRIVATE_KEY must start with 0x');
      }

      if (process.env.PRIVATE_KEY.length !== 66) {
        throw new Error('PRIVATE_KEY must be 64 characters long (excluding 0x prefix)');
      }

      this.provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
      this.wallet = new ethers.Wallet(process.env.PRIVATE_KEY, this.provider);
      this.contractAddress = contractInfo.address || process.env.CONTRACT_ADDRESS;
      
      if (this.contractAddress) {
        this.contract = new ethers.Contract(this.contractAddress, contractABI, this.wallet);
      }
      
      this.initialized = true;
      console.log('BlockchainService initialized successfully');
    } catch (error) {
      console.error('Failed to initialize BlockchainService:', error.message);
      throw error;
    }
  }

  async issueCertificate(studentName, course, institution, ipfsHash) {
    this.initialize();
    
    if (!this.contract) {
      throw new Error('Contract not deployed or address not set');
    }

    try {
      const tx = await this.contract.issueCertificate(studentName, course, institution, ipfsHash);
      const receipt = await tx.wait();
      
      // Extract certificate ID from the event
      const event = receipt.logs.find(log => {
        try {
          const parsed = this.contract.interface.parseLog(log);
          return parsed.name === 'CertificateIssued';
        } catch {
          return false;
        }
      });

      if (event) {
        const parsed = this.contract.interface.parseLog(event);
        return {
          certId: parsed.args.certId,
          txHash: receipt.hash,
          blockNumber: receipt.blockNumber
        };
      }

      throw new Error('Certificate issuance event not found');
    } catch (error) {
      console.error('Error issuing certificate:', error);
      throw error;
    }
  }

  async verifyCertificate(certId) {
    this.initialize();
    
    if (!this.contract) {
      throw new Error('Contract not deployed or address not set');
    }

    try {
      const certificate = await this.contract.verifyCertificate(certId);
      const isValid = await this.contract.getCertificateStatus(certId);
      
      return {
        studentName: certificate.studentName,
        course: certificate.course,
        institution: certificate.institution,
        ipfsHash: certificate.ipfsHash,
        issueDate: certificate.issueDate.toString(),
        isValid: isValid,
        issuer: certificate.issuer
      };
    } catch (error) {
      console.error('Error verifying certificate:', error);
      throw error;
    }
  }

  async revokeCertificate(certId) {
    this.initialize();
    
    if (!this.contract) {
      throw new Error('Contract not deployed or address not set');
    }

    try {
      const tx = await this.contract.revokeCertificate(certId);
      const receipt = await tx.wait();
      
      return {
        txHash: receipt.hash,
        blockNumber: receipt.blockNumber
      };
    } catch (error) {
      console.error('Error revoking certificate:', error);
      throw error;
    }
  }

  async authorizeIssuer(issuerAddress) {
    this.initialize();
    
    if (!this.contract) {
      throw new Error('Contract not deployed or address not set');
    }

    try {
      const tx = await this.contract.authorizeIssuer(issuerAddress);
      await tx.wait();
      return { success: true, txHash: tx.hash };
    } catch (error) {
      console.error('Error authorizing issuer:', error);
      throw error;
    }
  }

  async isAuthorizedIssuer(address) {
    this.initialize();
    
    if (!this.contract) {
      throw new Error('Contract not deployed or address not set');
    }

    try {
      return await this.contract.authorizedIssuers(address);
    } catch (error) {
      console.error('Error checking issuer authorization:', error);
      throw error;
    }
  }
}

module.exports = new BlockchainService();
