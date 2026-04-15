-- Add email verification fields to users table
ALTER TABLE users 
ADD COLUMN email_verified BOOLEAN DEFAULT FALSE,
ADD COLUMN verification_token VARCHAR(255),
ADD COLUMN token_expiry_time DATETIME;

-- Set existing internal users (non-USER/GUEST roles) as verified
UPDATE users 
SET email_verified = TRUE 
WHERE role_id IN (
    SELECT role_id FROM roles 
    WHERE role_name IN ('MANAGER', 'ADMIN', 'SUPERADMIN', 'TICKET_RESOLVER')
);
