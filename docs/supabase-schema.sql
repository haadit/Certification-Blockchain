-- Supabase Database Schema for CertChain
-- Run these SQL commands in your Supabase SQL editor

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create institutions table
CREATE TABLE institutions (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    wallet_address VARCHAR(42) UNIQUE NOT NULL,
    email VARCHAR(255) NOT NULL,
    contact_person VARCHAR(255),
    website VARCHAR(255),
    description TEXT,
    is_active BOOLEAN DEFAULT FALSE,
    authorized_at TIMESTAMP WITH TIME ZONE,
    authorized_by VARCHAR(42),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create certificates table
CREATE TABLE certificates (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    cert_id VARCHAR(66) UNIQUE NOT NULL,
    student_name VARCHAR(255) NOT NULL,
    course VARCHAR(255) NOT NULL,
    institution VARCHAR(255) NOT NULL,
    student_email VARCHAR(255),
    ipfs_hash VARCHAR(255) NOT NULL,
    ipfs_url VARCHAR(500) NOT NULL,
    issuer_address VARCHAR(42) NOT NULL,
    tx_hash VARCHAR(66),
    block_number BIGINT,
    issue_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_valid BOOLEAN DEFAULT TRUE,
    revoked_at TIMESTAMP WITH TIME ZONE,
    revoked_tx_hash VARCHAR(66),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create verification_logs table for audit trail
CREATE TABLE verification_logs (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    cert_id VARCHAR(66) NOT NULL,
    verifier_ip INET,
    verifier_user_agent TEXT,
    verification_result BOOLEAN NOT NULL,
    verification_details JSONB,
    verified_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_certificates_cert_id ON certificates(cert_id);
CREATE INDEX idx_certificates_student_email ON certificates(student_email);
CREATE INDEX idx_certificates_issuer_address ON certificates(issuer_address);
CREATE INDEX idx_certificates_is_valid ON certificates(is_valid);
CREATE INDEX idx_institutions_wallet_address ON institutions(wallet_address);
CREATE INDEX idx_institutions_is_active ON institutions(is_active);
CREATE INDEX idx_verification_logs_cert_id ON verification_logs(cert_id);
CREATE INDEX idx_verification_logs_verified_at ON verification_logs(verified_at);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_institutions_updated_at 
    BEFORE UPDATE ON institutions 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_certificates_updated_at 
    BEFORE UPDATE ON certificates 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create RLS (Row Level Security) policies
ALTER TABLE institutions ENABLE ROW LEVEL SECURITY;
ALTER TABLE certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE verification_logs ENABLE ROW LEVEL SECURITY;

-- Institutions policies
CREATE POLICY "Institutions are viewable by everyone" ON institutions
    FOR SELECT USING (true);

CREATE POLICY "Institutions can be inserted by anyone" ON institutions
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Institutions can be updated by authorized users" ON institutions
    FOR UPDATE USING (auth.role() = 'service_role');

-- Certificates policies
CREATE POLICY "Certificates are viewable by everyone" ON certificates
    FOR SELECT USING (true);

CREATE POLICY "Certificates can be inserted by service role" ON certificates
    FOR INSERT WITH CHECK (auth.role() = 'service_role');

CREATE POLICY "Certificates can be updated by service role" ON certificates
    FOR UPDATE USING (auth.role() = 'service_role');

-- Verification logs policies
CREATE POLICY "Verification logs are viewable by service role" ON verification_logs
    FOR SELECT USING (auth.role() = 'service_role');

CREATE POLICY "Verification logs can be inserted by service role" ON verification_logs
    FOR INSERT WITH CHECK (auth.role() = 'service_role');

-- Create views for easier querying
CREATE VIEW certificate_stats AS
SELECT 
    COUNT(*) as total_certificates,
    COUNT(*) FILTER (WHERE is_valid = true) as valid_certificates,
    COUNT(*) FILTER (WHERE is_valid = false) as revoked_certificates,
    COUNT(DISTINCT issuer_address) as total_issuers
FROM certificates;

CREATE VIEW institution_stats AS
SELECT 
    i.id,
    i.name,
    i.wallet_address,
    i.is_active,
    COUNT(c.id) as total_certificates,
    COUNT(c.id) FILTER (WHERE c.is_valid = true) as valid_certificates,
    COUNT(c.id) FILTER (WHERE c.is_valid = false) as revoked_certificates
FROM institutions i
LEFT JOIN certificates c ON i.wallet_address = c.issuer_address
GROUP BY i.id, i.name, i.wallet_address, i.is_active;

-- Insert sample data (optional)
INSERT INTO institutions (name, wallet_address, email, contact_person, website, description, is_active) VALUES
('Sample University', '0x1234567890123456789012345678901234567890', 'admin@sample.edu', 'John Doe', 'https://sample.edu', 'A leading educational institution', true),
('Tech Institute', '0x0987654321098765432109876543210987654321', 'contact@techinstitute.edu', 'Jane Smith', 'https://techinstitute.edu', 'Technology-focused education', false);

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO anon, authenticated;
