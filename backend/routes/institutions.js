const express = require('express');
const router = express.Router();
const blockchainService = require('../utils/blockchain');
const supabase = require('../utils/supabase');

// Register a new institution
router.post('/register', async (req, res) => {
  try {
    const { name, address, email, contactPerson, website, description } = req.body;
    
    if (!name || !address || !email) {
      return res.status(400).json({ 
        error: 'Missing required fields: name, address, email' 
      });
    }

    // Check if institution already exists
    const { data: existingInstitution, error: checkError } = await supabase
      .from('institutions')
      .select('*')
      .eq('wallet_address', address)
      .single();

    if (checkError && checkError.code !== 'PGRST116') { // PGRST116 is "not found"
      console.error('Supabase error:', checkError);
      return res.status(500).json({ error: 'Failed to check existing institution' });
    }

    if (existingInstitution) {
      return res.status(409).json({ 
        error: 'Institution with this wallet address already exists' 
      });
    }

    // Store institution in Supabase
    const { data, error } = await supabase
      .from('institutions')
      .insert({
        name,
        wallet_address: address,
        email,
        contact_person: contactPerson,
        website,
        description,
        is_active: false, // Needs admin approval
        created_at: new Date().toISOString()
      })
      .select();

    if (error) {
      console.error('Supabase error:', error);
      return res.status(500).json({ error: 'Failed to register institution' });
    }

    res.json({
      success: true,
      institution: data[0],
      message: 'Institution registered successfully. Awaiting admin approval.'
    });

  } catch (error) {
    console.error('Error registering institution:', error);
    res.status(500).json({ 
      error: 'Failed to register institution',
      message: error.message 
    });
  }
});

// Authorize institution (admin only)
router.post('/:institutionId/authorize', async (req, res) => {
  try {
    const { institutionId } = req.params;
    const { adminAddress } = req.body;

    // Get institution details
    const { data: institution, error: fetchError } = await supabase
      .from('institutions')
      .select('*')
      .eq('id', institutionId)
      .single();

    if (fetchError) {
      console.error('Supabase error:', fetchError);
      return res.status(500).json({ error: 'Failed to fetch institution' });
    }

    if (!institution) {
      return res.status(404).json({ error: 'Institution not found' });
    }

    // Authorize on blockchain
    await blockchainService.authorizeIssuer(institution.wallet_address);

    // Update institution status in Supabase
    const { data, error } = await supabase
      .from('institutions')
      .update({ 
        is_active: true,
        authorized_at: new Date().toISOString(),
        authorized_by: adminAddress
      })
      .eq('id', institutionId)
      .select();

    if (error) {
      console.error('Supabase error:', error);
      return res.status(500).json({ error: 'Failed to update institution status' });
    }

    res.json({
      success: true,
      institution: data[0],
      message: 'Institution authorized successfully'
    });

  } catch (error) {
    console.error('Error authorizing institution:', error);
    res.status(500).json({ 
      error: 'Failed to authorize institution',
      message: error.message 
    });
  }
});

// Get all institutions
router.get('/', async (req, res) => {
  try {
    const { active } = req.query;

    let query = supabase.from('institutions').select('*');
    
    if (active !== undefined) {
      query = query.eq('is_active', active === 'true');
    }

    const { data, error } = await query.order('created_at', { ascending: false });

    if (error) {
      console.error('Supabase error:', error);
      return res.status(500).json({ error: 'Failed to fetch institutions' });
    }

    res.json({
      success: true,
      institutions: data || []
    });

  } catch (error) {
    console.error('Error fetching institutions:', error);
    res.status(500).json({ 
      error: 'Failed to fetch institutions',
      message: error.message 
    });
  }
});

// Get institution by wallet address
router.get('/address/:address', async (req, res) => {
  try {
    const { address } = req.params;

    const { data, error } = await supabase
      .from('institutions')
      .select('*')
      .eq('wallet_address', address)
      .single();

    if (error && error.code !== 'PGRST116') { // PGRST116 is "not found"
      console.error('Supabase error:', error);
      return res.status(500).json({ error: 'Failed to fetch institution' });
    }

    if (!data) {
      return res.status(404).json({ error: 'Institution not found' });
    }

    // Check if institution is authorized on blockchain
    let isAuthorized = false;
    try {
      isAuthorized = await blockchainService.isAuthorizedIssuer(address);
    } catch (authError) {
      console.error('Error checking blockchain authorization:', authError);
      // Continue with isAuthorized = false if there's an error
    }

    res.json({
      success: true,
      institution: {
        ...data,
        blockchain_authorized: isAuthorized
      }
    });

  } catch (error) {
    console.error('Error fetching institution:', error);
    res.status(500).json({ 
      error: 'Failed to fetch institution',
      message: error.message 
    });
  }
});

// Get institution statistics
router.get('/:institutionId/stats', async (req, res) => {
  try {
    const { institutionId } = req.params;

    // Get institution details
    const { data: institution, error: institutionError } = await supabase
      .from('institutions')
      .select('*')
      .eq('id', institutionId)
      .single();

    if (institutionError) {
      console.error('Supabase error:', institutionError);
      return res.status(500).json({ error: 'Failed to fetch institution' });
    }

    if (!institution) {
      return res.status(404).json({ error: 'Institution not found' });
    }

    // Get certificate statistics
    const { count: totalCertificates, error: totalError } = await supabase
      .from('certificates')
      .select('*', { count: 'exact', head: true })
      .eq('issuer_address', institution.wallet_address);

    if (totalError) {
      console.error('Supabase error:', totalError);
      return res.status(500).json({ error: 'Failed to fetch certificate statistics' });
    }

    const { count: validCertificates, error: validError } = await supabase
      .from('certificates')
      .select('*', { count: 'exact', head: true })
      .eq('issuer_address', institution.wallet_address)
      .eq('is_valid', true);

    if (validError) {
      console.error('Supabase error:', validError);
      return res.status(500).json({ error: 'Failed to fetch certificate statistics' });
    }

    const { count: revokedCertificates, error: revokedError } = await supabase
      .from('certificates')
      .select('*', { count: 'exact', head: true })
      .eq('issuer_address', institution.wallet_address)
      .eq('is_valid', false);

    if (revokedError) {
      console.error('Supabase error:', revokedError);
      return res.status(500).json({ error: 'Failed to fetch certificate statistics' });
    }

    res.json({
      success: true,
      institution: institution,
      statistics: {
        totalCertificates: totalCertificates || 0,
        validCertificates: validCertificates || 0,
        revokedCertificates: revokedCertificates || 0,
        generatedAt: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('Error fetching institution statistics:', error);
    res.status(500).json({ 
      error: 'Failed to fetch institution statistics',
      message: error.message 
    });
  }
});

module.exports = router;
