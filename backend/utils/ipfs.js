const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');

class IPFSService {
  constructor() {
    this.pinataApiKey = process.env.PINATA_API_KEY;
    this.pinataSecretKey = process.env.PINATA_SECRET_KEY;
    this.pinataUrl = 'https://api.pinata.cloud';
  }

  async uploadFile(filePath, fileName) {
    try {
      const formData = new FormData();
      formData.append('file', fs.createReadStream(filePath));
      formData.append('pinataMetadata', JSON.stringify({
        name: fileName,
        keyvalues: {
          type: 'certificate',
          uploadedAt: new Date().toISOString()
        }
      }));
      formData.append('pinataOptions', JSON.stringify({
        cidVersion: 0
      }));

      const response = await axios.post(`${this.pinataUrl}/pinning/pinFileToIPFS`, formData, {
        headers: {
          'Content-Type': `multipart/form-data; boundary=${formData.getBoundary()}`,
          'pinata_api_key': this.pinataApiKey,
          'pinata_secret_api_key': this.pinataSecretKey
        }
      });

      return {
        ipfsHash: response.data.IpfsHash,
        pinSize: response.data.PinSize,
        timestamp: response.data.Timestamp
      };
    } catch (error) {
      console.error('Error uploading to IPFS:', error.response?.data || error.message);
      throw new Error('Failed to upload file to IPFS');
    }
  }

  async uploadJSON(metadata) {
    try {
      const response = await axios.post(`${this.pinataUrl}/pinning/pinJSONToIPFS`, {
        pinataContent: metadata,
        pinataMetadata: {
          name: `certificate-metadata-${Date.now()}`,
          keyvalues: {
            type: 'certificate-metadata',
            uploadedAt: new Date().toISOString()
          }
        },
        pinataOptions: {
          cidVersion: 0
        }
      }, {
        headers: {
          'Content-Type': 'application/json',
          'pinata_api_key': this.pinataApiKey,
          'pinata_secret_api_key': this.pinataSecretKey
        }
      });

      return {
        ipfsHash: response.data.IpfsHash,
        pinSize: response.data.PinSize,
        timestamp: response.data.Timestamp
      };
    } catch (error) {
      console.error('Error uploading JSON to IPFS:', error.response?.data || error.message);
      throw new Error('Failed to upload metadata to IPFS');
    }
  }

  getIPFSUrl(ipfsHash) {
    return `https://gateway.pinata.cloud/ipfs/${ipfsHash}`;
  }

  // Alternative method using web3.storage (if Pinata is not available)
  async uploadToWeb3Storage(filePath, fileName) {
    // This would require web3.storage package
    // For now, we'll use Pinata as the primary method
    throw new Error('Web3.Storage integration not implemented yet');
  }
}

module.exports = new IPFSService();
