const express = require('express');
const router = express.Router();
const blockchainService = require('../utils/blockchain');
const supabase = require('../utils/supabase');
const ipfsService = require('../utils/ipfs');
const templateGenerator = require('../utils/templateGenerator');
const htmlTemplateRenderer = require('../utils/htmlTemplateRenderer');
const { getAvailableLanguages } = require('../utils/languageTranslations');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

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
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'), false);
    }
  }
});

// Test route to verify router is working
router.get('/test', (req, res) => {
  res.json({ message: 'Certificates router is working!', timestamp: new Date().toISOString() });
});

// Get available templates
router.get('/templates', async (req, res) => {
  try {
    const templates = templateGenerator.getAvailableTemplates();
    res.json({ templates });
  } catch (error) {
    console.error('Error fetching templates:', error);
    res.status(500).json({ 
      error: 'Failed to fetch templates',
      message: error.message 
    });
  }
});

// Get available languages
router.get('/languages', (req, res) => {
  try {
    const languages = getAvailableLanguages();
    res.json({ languages });
  } catch (error) {
    console.error('Error fetching languages:', error);
    res.status(500).json({ 
      error: 'Failed to fetch languages',
      message: error.message 
    });
  }
});

// Get HTML preview of a template
// This route must be before /:certId to avoid conflicts
router.get('/template-preview/:templateId', (req, res) => {
  try {
    const { templateId } = req.params;
    const { studentName, course, institution, studentEmail, language } = req.query;

    // Use custom data if provided, otherwise use sample data
    const data = (studentName && course && institution) ? {
      studentName,
      course,
      institution,
      studentEmail: studentEmail || ''
    } : null;

    // Use language parameter, default to 'en'
    const lang = language || 'en';

    const html = htmlTemplateRenderer.generatePreview(templateId, data, lang);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(html);
  } catch (error) {
    console.error('Error generating template preview:', error);
    res.status(500).json({ 
      error: 'Failed to generate template preview',
      message: error.message 
    });
  }
});

// Generate certificate preview (returns PDF as base64)
// IMPORTANT: This route must be defined before dynamic routes like /:certId to avoid conflicts
router.post('/preview', async (req, res) => {
  console.log('[PREVIEW ROUTE] ====== ROUTE HIT ======');
  console.log('[PREVIEW ROUTE] Request received at', new Date().toISOString());
  console.log('[PREVIEW ROUTE] Method:', req.method);
  console.log('[PREVIEW ROUTE] Path:', req.path);
  console.log('[PREVIEW ROUTE] Original URL:', req.originalUrl);
  console.log('[PREVIEW ROUTE] Body:', JSON.stringify(req.body, null, 2));
  try {
    const { studentName, course, institution, studentEmail, templateType, language } = req.body;
    
    if (!studentName || !course || !institution || !templateType) {
      return res.status(400).json({ 
        error: 'Missing required fields: studentName, course, institution, and templateType' 
      });
    }
    
    // Generate certificate PDF from template
    console.log('[PREVIEW ROUTE] Generating certificate with template:', templateType);
    console.log('[PREVIEW ROUTE] Language:', language || 'en (default)');
    console.log('[PREVIEW ROUTE] Data:', { studentName, course, institution, studentEmail: studentEmail || 'N/A' });
    
    let certificateFilePath;
    try {
      certificateFilePath = await templateGenerator.generateCertificate({
        studentName,
        course,
        institution,
        studentEmail,
        language: language || 'en'
      }, templateType);
      console.log('[PREVIEW ROUTE] Certificate generated at:', certificateFilePath);
      console.log('[PREVIEW ROUTE] Certificate path type:', typeof certificateFilePath);
    } catch (genError) {
      console.error('[PREVIEW ROUTE] Error in generateCertificate:', genError);
      console.error('[PREVIEW ROUTE] Error stack:', genError.stack);
      throw new Error(`Failed to generate certificate: ${genError.message}`);
    }
    
    // templateGenerator should return absolute path, but ensure it is
    let absoluteFilePath = certificateFilePath;
    if (!path.isAbsolute(absoluteFilePath)) {
      console.log('[PREVIEW ROUTE] Path is relative, converting to absolute...');
      absoluteFilePath = path.resolve(certificateFilePath);
    }
    
    console.log('[PREVIEW ROUTE] Using absolute path:', absoluteFilePath);
    
    // The promise should already wait for file to be created and verified
    // But do a quick sanity check
    if (!fs.existsSync(absoluteFilePath)) {
      // List files in uploads directory for debugging
      const uploadsDir = path.join(__dirname, '..', 'uploads');
      console.error('[PREVIEW ROUTE] File not found immediately. Listing uploads directory:');
      try {
        const files = fs.readdirSync(uploadsDir);
        console.error('[PREVIEW ROUTE] Files in uploads:', files.slice(-10)); // Last 10 files
        console.error('[PREVIEW ROUTE] Expected filename:', path.basename(absoluteFilePath));
      } catch (listError) {
        console.error('[PREVIEW ROUTE] Could not list uploads directory:', listError);
      }
      throw new Error(`Generated PDF file not found at: ${absoluteFilePath}. The promise resolved but file is missing.`);
    }
    
    const finalStats = fs.statSync(absoluteFilePath);
    console.log('[PREVIEW ROUTE] File verified - size:', finalStats.size, 'bytes');
    if (finalStats.size === 0) {
      throw new Error(`PDF file exists but is empty (0 bytes) at: ${absoluteFilePath}`);
    }
    
    // Read the file with error handling
    let pdfBuffer;
    try {
      pdfBuffer = fs.readFileSync(absoluteFilePath);
      console.log('[PREVIEW ROUTE] PDF file read successfully, buffer length:', pdfBuffer.length, 'bytes');
    } catch (readError) {
      console.error('[PREVIEW ROUTE] CRITICAL: Failed to read PDF file:', readError);
      throw new Error(`Failed to read PDF file: ${readError.message}`);
    }
    
    if (!pdfBuffer || pdfBuffer.length === 0) {
      throw new Error(`PDF buffer is empty after reading file. File size was ${finalStats.size} bytes but buffer is 0.`);
    }
    
    console.log('[PREVIEW ROUTE] Converting buffer to base64...');
    const pdfBase64 = pdfBuffer.toString('base64');
    console.log('[PREVIEW ROUTE] PDF converted to base64, length:', pdfBase64.length);
    
    // Multiple validation checks
    if (!pdfBase64) {
      console.error('[PREVIEW ROUTE] pdfBase64 is null or undefined');
      throw new Error('Base64 conversion returned null/undefined');
    }
    
    if (typeof pdfBase64 !== 'string') {
      console.error('[PREVIEW ROUTE] pdfBase64 is not a string, type:', typeof pdfBase64);
      throw new Error(`Base64 conversion returned non-string type: ${typeof pdfBase64}`);
    }
    
    if (pdfBase64.length === 0) {
      console.error('[PREVIEW ROUTE] pdfBase64 is empty string');
      console.error('[PREVIEW ROUTE] Original buffer length:', pdfBuffer.length);
      throw new Error('Base64 conversion resulted in empty string');
    }
    
    // Ensure base64 data is substantial
    if (pdfBase64.length < 100) {
      console.error('[PREVIEW ROUTE] Base64 data is suspiciously short:', pdfBase64.length);
      throw new Error(`Base64 data is too short (${pdfBase64.length} chars). Expected at least 100. PDF generation likely failed.`);
    }
    
    console.log('[PREVIEW ROUTE] Base64 validation passed. Creating data URI...');
    
    const dataUri = `data:application/pdf;base64,${pdfBase64}`;
    console.log('[PREVIEW ROUTE] Data URI created, total length:', dataUri.length);
    console.log('[PREVIEW ROUTE] First 100 chars of data URI:', dataUri.substring(0, 100));
    
    // Verify the data URI format one more time
    const parts = dataUri.split(',');
    if (parts.length !== 2 || parts[1].length === 0) {
      console.error('[PREVIEW ROUTE] Data URI validation failed. Parts:', parts.length, 'Base64 length:', parts[1]?.length || 0);
      throw new Error(`Data URI format is invalid. Expected 2 parts, got ${parts.length}. Base64 part length: ${parts[1]?.length || 0}`);
    }
    
    console.log('[PREVIEW ROUTE] All validations passed. Sending response...');
    
    // Clean up temporary file AFTER sending response (async, don't await)
    fs.unlink(absoluteFilePath, (err) => {
      if (err) {
        console.error('[PREVIEW ROUTE] Error cleaning up preview file:', err);
      } else {
        console.log('[PREVIEW ROUTE] Preview file cleaned up successfully');
      }
    });
    
    // Send response
    res.json({
      success: true,
      pdf: dataUri
    });
    
    console.log('[PREVIEW ROUTE] Response sent successfully with PDF data');
    
  } catch (error) {
    console.error('[PREVIEW ROUTE] Error generating preview:', error);
    console.error('[PREVIEW ROUTE] Error stack:', error.stack);
    console.error('[PREVIEW ROUTE] Error details:', {
      name: error.name,
      message: error.message,
      code: error.code
    });
    res.status(500).json({ 
      error: 'Failed to generate preview',
      message: error.message,
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// Issue a new certificate
router.post('/issue', upload.single('certificate'), async (req, res) => {
  try {
    const { studentName, course, institution, studentEmail, issuerAddress, templateType, language } = req.body;
    
    let certificateFilePath = null;
    
    // If templateType is provided, generate PDF from template
    if (templateType) {
      if (!studentName || !course || !institution) {
        return res.status(400).json({ 
          error: 'Missing required fields: studentName, course, and institution' 
        });
      }
      
      // Generate certificate PDF from template
      certificateFilePath = await templateGenerator.generateCertificate({
        studentName,
        course,
        institution,
        studentEmail,
        language: language || 'en'
      }, templateType);
      
      // Create a file object compatible with multer
      req.file = {
        path: certificateFilePath,
        originalname: `certificate-${Date.now()}.pdf`,
        mimetype: 'application/pdf'
      };
    } else {
      // Traditional file upload path
      if (!studentName || !course || !institution || !req.file) {
        return res.status(400).json({ 
          error: 'Missing required fields: studentName, course, institution, and certificate file' 
        });
      }
    }

    // Check if issuer is authorized
    try {
      const isAuthorized = await blockchainService.isAuthorizedIssuer(issuerAddress);
      if (!isAuthorized) {
        return res.status(403).json({ 
          error: 'Issuer address is not authorized to issue certificates' 
        });
      }
    } catch (authError) {
      console.error('Error checking authorization:', authError);
      return res.status(500).json({ 
        error: 'Failed to check issuer authorization',
        message: authError.message 
      });
    }

    // Upload certificate to IPFS
    const ipfsResult = await ipfsService.uploadFile(req.file.path, req.file.originalname);
    
    // Issue certificate on blockchain
    const blockchainResult = await blockchainService.issueCertificate(
      studentName,
      course,
      institution,
      ipfsResult.ipfsHash
    );

    // Store metadata in Supabase
    const { data, error } = await supabase
      .from('certificates')
      .insert({
        cert_id: blockchainResult.certId,
        student_name: studentName,
        course: course,
        institution: institution,
        student_email: studentEmail,
        ipfs_hash: ipfsResult.ipfsHash,
        ipfs_url: ipfsService.getIPFSUrl(ipfsResult.ipfsHash),
        issuer_address: issuerAddress,
        tx_hash: blockchainResult.txHash,
        block_number: blockchainResult.blockNumber,
        issue_date: new Date().toISOString(),
        is_valid: true
      })
      .select();

    if (error) {
      console.error('Supabase error:', error);
      return res.status(500).json({ error: 'Failed to store certificate metadata' });
    }

    // Clean up uploaded/generated file
    try {
      if (fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
    } catch (cleanupError) {
      console.error('Error cleaning up file:', cleanupError);
      // Continue even if cleanup fails
    }

    res.json({
      success: true,
      certificate: {
        certId: blockchainResult.certId,
        studentName,
        course,
        institution,
        ipfsHash: ipfsResult.ipfsHash,
        ipfsUrl: ipfsService.getIPFSUrl(ipfsResult.ipfsHash),
        txHash: blockchainResult.txHash,
        blockNumber: blockchainResult.blockNumber,
        issueDate: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('Error issuing certificate:', error);
    res.status(500).json({ 
      error: 'Failed to issue certificate',
      message: error.message 
    });
  }
});

// Get certificate by ID
router.get('/:certId', async (req, res) => {
  try {
    const { certId } = req.params;

    // Get certificate from blockchain
    const blockchainCert = await blockchainService.verifyCertificate(certId);
    
    // Get additional metadata from Supabase
    const { data, error } = await supabase
      .from('certificates')
      .select('*')
      .eq('cert_id', certId)
      .single();

    if (error && error.code !== 'PGRST116') { // PGRST116 is "not found"
      console.error('Supabase error:', error);
      return res.status(500).json({ error: 'Failed to fetch certificate metadata' });
    }

    res.json({
      certId,
      ...blockchainCert,
      metadata: data || null,
      ipfsUrl: ipfsService.getIPFSUrl(blockchainCert.ipfsHash)
    });

  } catch (error) {
    console.error('Error fetching certificate:', error);
    res.status(500).json({ 
      error: 'Failed to fetch certificate',
      message: error.message 
    });
  }
});

// Revoke certificate
router.post('/:certId/revoke', async (req, res) => {
  try {
    const { certId } = req.params;
    const { issuerAddress } = req.body;

    // Check if issuer is authorized
    const isAuthorized = await blockchainService.isAuthorizedIssuer(issuerAddress);
    if (!isAuthorized) {
      return res.status(403).json({ 
        error: 'Issuer address is not authorized to revoke certificates' 
      });
    }

    // Revoke on blockchain
    const blockchainResult = await blockchainService.revokeCertificate(certId);

    // Update metadata in Supabase
    const { error } = await supabase
      .from('certificates')
      .update({ 
        is_valid: false,
        revoked_at: new Date().toISOString(),
        revoked_tx_hash: blockchainResult.txHash
      })
      .eq('cert_id', certId);

    if (error) {
      console.error('Supabase error:', error);
      return res.status(500).json({ error: 'Failed to update certificate metadata' });
    }

    res.json({
      success: true,
      certId,
      txHash: blockchainResult.txHash,
      blockNumber: blockchainResult.blockNumber,
      revokedAt: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error revoking certificate:', error);
    res.status(500).json({ 
      error: 'Failed to revoke certificate',
      message: error.message 
    });
  }
});

// Get certificates by student email
router.get('/student/:email', async (req, res) => {
  try {
    const { email } = req.params;

    const { data, error } = await supabase
      .from('certificates')
      .select('*')
      .eq('student_email', email)
      .order('issue_date', { ascending: false });

    if (error) {
      console.error('Supabase error:', error);
      return res.status(500).json({ error: 'Failed to fetch student certificates' });
    }

    res.json({
      certificates: data || []
    });

  } catch (error) {
    console.error('Error fetching student certificates:', error);
    res.status(500).json({ 
      error: 'Failed to fetch student certificates',
      message: error.message 
    });
  }
});

module.exports = router;
