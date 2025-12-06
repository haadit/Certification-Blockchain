const express = require('express');
const router = express.Router();
const ipfsService = require('../utils/ipfs');
const multer = require('multer');
const path = require('path');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    // Allow PDF files
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'), false);
    }
  }
});

// Upload file to IPFS
router.post('/file', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    // Upload to IPFS
    const ipfsResult = await ipfsService.uploadFile(req.file.path, req.file.originalname);
    
    // Clean up uploaded file
    const fs = require('fs');
    fs.unlinkSync(req.file.path);

    res.json({
      success: true,
      ipfsHash: ipfsResult.ipfsHash,
      ipfsUrl: ipfsService.getIPFSUrl(ipfsResult.ipfsHash),
      fileName: req.file.originalname,
      fileSize: ipfsResult.pinSize,
      uploadedAt: new Date(ipfsResult.timestamp).toISOString()
    });

  } catch (error) {
    console.error('Error uploading file:', error);
    
    // Clean up file on error
    if (req.file) {
      const fs = require('fs');
      try {
        fs.unlinkSync(req.file.path);
      } catch (cleanupError) {
        console.error('Error cleaning up file:', cleanupError);
      }
    }

    res.status(500).json({ 
      error: 'Failed to upload file to IPFS',
      message: error.message 
    });
  }
});

// Upload JSON metadata to IPFS
router.post('/metadata', async (req, res) => {
  try {
    const { metadata } = req.body;
    
    if (!metadata) {
      return res.status(400).json({ error: 'No metadata provided' });
    }

    // Upload to IPFS
    const ipfsResult = await ipfsService.uploadJSON(metadata);

    res.json({
      success: true,
      ipfsHash: ipfsResult.ipfsHash,
      ipfsUrl: ipfsService.getIPFSUrl(ipfsResult.ipfsHash),
      metadata: metadata,
      uploadedAt: new Date(ipfsResult.timestamp).toISOString()
    });

  } catch (error) {
    console.error('Error uploading metadata:', error);
    res.status(500).json({ 
      error: 'Failed to upload metadata to IPFS',
      message: error.message 
    });
  }
});

// Get file from IPFS
router.get('/ipfs/:hash', async (req, res) => {
  try {
    const { hash } = req.params;
    const ipfsUrl = ipfsService.getIPFSUrl(hash);
    
    res.json({
      ipfsHash: hash,
      ipfsUrl: ipfsUrl,
      gateway: 'Pinata Gateway'
    });

  } catch (error) {
    console.error('Error getting IPFS file:', error);
    res.status(500).json({ 
      error: 'Failed to get IPFS file',
      message: error.message 
    });
  }
});

module.exports = router;
