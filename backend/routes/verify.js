const express = require('express');
const router = express.Router();
const blockchainService = require('../utils/blockchain');
const supabase = require('../utils/supabase');
const ipfsService = require('../utils/ipfs');
const qrcode = require('qrcode');

// Verify certificate by ID
router.get('/:certId', async (req, res) => {
  try {
    const { certId } = req.params;

    // Get certificate from blockchain
    const certificate = await blockchainService.verifyCertificate(certId);
    
    // Get additional metadata from Supabase
    const { data: metadata, error } = await supabase
      .from('certificates')
      .select('*')
      .eq('cert_id', certId)
      .single();

    if (error && error.code !== 'PGRST116') { // PGRST116 is "not found"
      console.error('Supabase error:', error);
      return res.status(500).json({ error: 'Failed to fetch certificate metadata' });
    }

    const verificationResult = {
      certId,
      isValid: certificate.isValid,
      studentName: certificate.studentName,
      course: certificate.course,
      institution: certificate.institution,
      issueDate: new Date(parseInt(certificate.issueDate) * 1000).toISOString(),
      issuer: certificate.issuer,
      ipfsHash: certificate.ipfsHash,
      ipfsUrl: ipfsService.getIPFSUrl(certificate.ipfsHash),
      metadata: metadata || null,
      verifiedAt: new Date().toISOString()
    };

    res.json({
      success: true,
      certificate: verificationResult,
      status: certificate.isValid ? 'VALID' : 'REVOKED'
    });

  } catch (error) {
    console.error('Error verifying certificate:', error);
    
    // Check if it's a "certificate does not exist" error
    if (error.message.includes('Certificate does not exist')) {
      return res.status(404).json({ 
        success: false,
        error: 'Certificate not found',
        certId: req.params.certId,
        status: 'NOT_FOUND'
      });
    }

    res.status(500).json({ 
      success: false,
      error: 'Failed to verify certificate',
      message: error.message 
    });
  }
});

// Generate QR code for certificate verification
router.get('/:certId/qr', async (req, res) => {
  try {
    const { certId } = req.params;
    const verificationUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/verify/${certId}`;
    
    // Generate QR code
    const qrCodeDataURL = await qrcode.toDataURL(verificationUrl, {
      width: 300,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      }
    });

    res.json({
      success: true,
      certId,
      verificationUrl,
      qrCode: qrCodeDataURL
    });

  } catch (error) {
    console.error('Error generating QR code:', error);
    res.status(500).json({ 
      error: 'Failed to generate QR code',
      message: error.message 
    });
  }
});

// Bulk verify multiple certificates
router.post('/bulk', async (req, res) => {
  try {
    const { certIds } = req.body;
    
    if (!Array.isArray(certIds) || certIds.length === 0) {
      return res.status(400).json({ error: 'certIds must be a non-empty array' });
    }

    if (certIds.length > 10) {
      return res.status(400).json({ error: 'Maximum 10 certificates can be verified at once' });
    }

    const verificationResults = [];

    for (const certId of certIds) {
      try {
        const certificate = await blockchainService.verifyCertificate(certId);
        
        verificationResults.push({
          certId,
          isValid: certificate.isValid,
          studentName: certificate.studentName,
          course: certificate.course,
          institution: certificate.institution,
          issueDate: new Date(parseInt(certificate.issueDate) * 1000).toISOString(),
          status: certificate.isValid ? 'VALID' : 'REVOKED'
        });
      } catch (error) {
        verificationResults.push({
          certId,
          isValid: false,
          status: 'NOT_FOUND',
          error: error.message
        });
      }
    }

    res.json({
      success: true,
      results: verificationResults,
      verifiedAt: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error bulk verifying certificates:', error);
    res.status(500).json({ 
      error: 'Failed to bulk verify certificates',
      message: error.message 
    });
  }
});

// Get verification statistics
router.get('/stats/overview', async (req, res) => {
  try {
    // Get total certificates count from Supabase
    const { count: totalCertificates, error: countError } = await supabase
      .from('certificates')
      .select('*', { count: 'exact', head: true });

    if (countError) {
      console.error('Supabase error:', countError);
      return res.status(500).json({ error: 'Failed to fetch statistics' });
    }

    // Get valid certificates count
    const { count: validCertificates, error: validError } = await supabase
      .from('certificates')
      .select('*', { count: 'exact', head: true })
      .eq('is_valid', true);

    if (validError) {
      console.error('Supabase error:', validError);
      return res.status(500).json({ error: 'Failed to fetch statistics' });
    }

    // Get revoked certificates count
    const { count: revokedCertificates, error: revokedError } = await supabase
      .from('certificates')
      .select('*', { count: 'exact', head: true })
      .eq('is_valid', false);

    if (revokedError) {
      console.error('Supabase error:', revokedError);
      return res.status(500).json({ error: 'Failed to fetch statistics' });
    }

    res.json({
      success: true,
      statistics: {
        totalCertificates: totalCertificates || 0,
        validCertificates: validCertificates || 0,
        revokedCertificates: revokedCertificates || 0,
        generatedAt: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('Error fetching verification statistics:', error);
    res.status(500).json({ 
      error: 'Failed to fetch verification statistics',
      message: error.message 
    });
  }
});

module.exports = router;
