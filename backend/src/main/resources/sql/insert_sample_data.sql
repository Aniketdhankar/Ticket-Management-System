-- ============================================
-- SAMPLE DATA INSERTION SCRIPT
-- ============================================
-- This script populates the database with sample departments, queues, categories, and knowledge base articles

-- ============================================
-- 1. INSERT DEPARTMENTS
-- ============================================
INSERT INTO departments (name, description, is_active) VALUES
('Sales', 'Sales and revenue management department', TRUE),
('Customer Support', 'Customer service and support department', TRUE),
('Technical Support', 'Technical assistance and IT support', TRUE),
('Human Resources', 'HR and recruitment department', TRUE),
('Billing', 'Billing and payment processing', TRUE);

-- ============================================
-- 2. INSERT QUEUES
-- ============================================
-- Queues for Sales Department (ID=1)
INSERT INTO queues (department_id, name, description, is_active) VALUES
(1, 'New Leads', 'Queue for new customer inquiries', TRUE),
(1, 'Follow-ups', 'Queue for customer follow-ups', TRUE),
(1, 'Quote Requests', 'Queue for quote and pricing requests', TRUE);

-- Queues for Customer Support Department (ID=2)
INSERT INTO queues (department_id, name, description, is_active) VALUES
(2, 'General Inquiries', 'General customer questions', TRUE),
(2, 'Complaints', 'Customer complaints and issues', TRUE),
(2, 'Feedback', 'Customer feedback and suggestions', TRUE);

-- Queues for Technical Support Department (ID=3)
INSERT INTO queues (department_id, name, description, is_active) VALUES
(3, 'Bug Reports', 'Software bugs and issues', TRUE),
(3, 'Feature Requests', 'Feature requests and enhancements', TRUE),
(3, 'System Issues', 'System outages and connectivity problems', TRUE);

-- Queues for HR Department (ID=4)
INSERT INTO queues (department_id, name, description, is_active) VALUES
(4, 'Recruitment', 'Job applications and recruitment', TRUE),
(4, 'Employee Issues', 'Employee concerns and HR matters', TRUE),
(4, 'Leave Requests', 'Leave and time-off requests', TRUE);

-- Queues for Billing Department (ID=5)
INSERT INTO queues (department_id, name, description, is_active) VALUES
(5, 'Invoices', 'Invoice and billing inquiries', TRUE),
(5, 'Payments', 'Payment processing and receipts', TRUE),
(5, 'Refunds', 'Refund requests and disputes', TRUE);

-- ============================================
-- 3. INSERT CATEGORIES
-- ============================================
-- Categories for Sales -> New Leads (Queue ID=1)
INSERT INTO categories (department_id, queue_id, name, description, default_priority, is_active) VALUES
(1, 1, 'Enterprise', 'Large enterprise inquiries', 'HIGH', TRUE),
(1, 1, 'SMB', 'Small and medium business inquiries', 'MEDIUM', TRUE),
(1, 1, 'Startup', 'Startup and early-stage inquiries', 'LOW', TRUE);

-- Categories for Sales -> Follow-ups (Queue ID=2)
INSERT INTO categories (department_id, queue_id, name, description, default_priority, is_active) VALUES
(1, 2, 'Hot Leads', 'High-priority follow-ups', 'HIGH', TRUE),
(1, 2, 'Cold Leads', 'Low-priority follow-ups', 'LOW', TRUE);

-- Categories for Sales -> Quote Requests (Queue ID=3)
INSERT INTO categories (department_id, queue_id, name, description, default_priority, is_active) VALUES
(1, 3, 'Standard Package', 'Standard pricing inquiries', 'MEDIUM', TRUE),
(1, 3, 'Custom Package', 'Custom pricing and enterprise deals', 'HIGH', TRUE);

-- Categories for Customer Support -> General Inquiries (Queue ID=4)
INSERT INTO categories (department_id, queue_id, name, description, default_priority, is_active) VALUES
(2, 4, 'Account Help', 'Account-related questions', 'MEDIUM', TRUE),
(2, 4, 'Product Info', 'Product information requests', 'MEDIUM', TRUE),
(2, 4, 'How-to Guides', 'Usage and how-to questions', 'LOW', TRUE);

-- Categories for Customer Support -> Complaints (Queue ID=5)
INSERT INTO categories (department_id, queue_id, name, description, default_priority, is_active) VALUES
(2, 5, 'Service Quality', 'Service quality complaints', 'HIGH', TRUE),
(2, 5, 'Billing Issues', 'Billing-related complaints', 'HIGH', TRUE),
(2, 5, 'Product Issues', 'Issues with product or service', 'MEDIUM', TRUE);

-- Categories for Customer Support -> Feedback (Queue ID=6)
INSERT INTO categories (department_id, queue_id, name, description, default_priority, is_active) VALUES
(2, 6, 'Feature Ideas', 'New feature suggestions', 'LOW', TRUE),
(2, 6, 'UI/UX Feedback', 'User interface and experience feedback', 'MEDIUM', TRUE);

-- Categories for Technical Support -> Bug Reports (Queue ID=7)
INSERT INTO categories (department_id, queue_id, name, description, default_priority, is_active) VALUES
(3, 7, 'Frontend Bugs', 'User interface/frontend bugs', 'MEDIUM', TRUE),
(3, 7, 'Backend Bugs', 'Server/backend bugs', 'HIGH', TRUE),
(3, 7, 'Database Bugs', 'Database-related issues', 'HIGH', TRUE);

-- Categories for Technical Support -> Feature Requests (Queue ID=8)
INSERT INTO categories (department_id, queue_id, name, description, default_priority, is_active) VALUES
(3, 8, 'Performance', 'Performance optimization requests', 'MEDIUM', TRUE),
(3, 8, 'Security', 'Security enhancement requests', 'HIGH', TRUE),
(3, 8, 'Integration', 'Third-party integration requests', 'MEDIUM', TRUE);

-- Categories for Technical Support -> System Issues (Queue ID=9)
INSERT INTO categories (department_id, queue_id, name, description, default_priority, is_active) VALUES
(3, 9, 'Downtime', 'System downtime incidents', 'CRITICAL', TRUE),
(3, 9, 'Slow Performance', 'Slow server response issues', 'HIGH', TRUE),
(3, 9, 'API Issues', 'API availability and errors', 'HIGH', TRUE);

-- Categories for HR -> Recruitment (Queue ID=10)
INSERT INTO categories (department_id, queue_id, name, description, default_priority, is_active) VALUES
(4, 10, 'Junior Positions', 'Entry-level job applications', 'MEDIUM', TRUE),
(4, 10, 'Senior Positions', 'Senior and management applications', 'MEDIUM', TRUE);

-- Categories for HR -> Employee Issues (Queue ID=11)
INSERT INTO categories (department_id, queue_id, name, description, default_priority, is_active) VALUES
(4, 11, 'Salary Issues', 'Salary and compensation concerns', 'HIGH', TRUE),
(4, 11, 'Work Environment', 'Workplace environment concerns', 'MEDIUM', TRUE);

-- Categories for HR -> Leave Requests (Queue ID=12)
INSERT INTO categories (department_id, queue_id, name, description, default_priority, is_active) VALUES
(4, 12, 'Vacation', 'Vacation leave requests', 'LOW', TRUE),
(4, 12, 'Sick Leave', 'Sick leave requests', 'MEDIUM', TRUE),
(4, 12, 'Other Leave', 'Other leave types', 'LOW', TRUE);

-- Categories for Billing -> Invoices (Queue ID=13)
INSERT INTO categories (department_id, queue_id, name, description, default_priority, is_active) VALUES
(5, 13, 'Invoice Inquiry', 'Invoice questions and details', 'MEDIUM', TRUE),
(5, 13, 'Duplicate Invoice', 'Duplicate invoice issues', 'HIGH', TRUE);

-- Categories for Billing -> Payments (Queue ID=14)
INSERT INTO categories (department_id, queue_id, name, description, default_priority, is_active) VALUES
(5, 14, 'Payment Methods', 'Payment method inquiries', 'MEDIUM', TRUE),
(5, 14, 'Payment Confirmation', 'Payment receipt and confirmation', 'LOW', TRUE);

-- Categories for Billing -> Refunds (Queue ID=15)
INSERT INTO categories (department_id, queue_id, name, description, default_priority, is_active) VALUES
(5, 15, 'Refund Request', 'Refund request processing', 'HIGH', TRUE),
(5, 15, 'Refund Status', 'Refund status inquiry', 'MEDIUM', TRUE);

-- ============================================
-- 4. INSERT KNOWLEDGE BASE ARTICLES
-- ============================================

-- KB Articles for Category: Account Help (ID=1)
INSERT INTO knowledge_articles (category_id, title, summary, problem_statement, resolution_steps, faqs, is_active) VALUES
(1, 'How to Reset Your Password',
'Complete guide to reset your account password securely',
'Forgot your password and cannot login to your account?',
JSON_ARRAY(
  'Click on "Forgot Password" on the login page',
  'Enter your registered email address',
  'Check your email inbox for reset link (also check spam)',
  'Click the reset link (valid for 24 hours)',
  'Enter your new password twice',
  'Click "Reset Password" to confirm',
  'You can now login with your new password'
),
JSON_ARRAY(
  JSON_OBJECT('question', 'How long is the reset link valid?', 'answer', 'The reset link expires after 24 hours'),
  JSON_OBJECT('question', 'What if I don''t receive the email?', 'answer', 'Check spam folder or contact support at support@example.com'),
  JSON_OBJECT('question', 'Can I reset password via phone?', 'answer', 'No, currently only via email')
),
TRUE);

INSERT INTO knowledge_articles (category_id, title, summary, problem_statement, resolution_steps, faqs, is_active) VALUES
(1, 'Update Your Profile Information',
'How to update your account profile details and settings',
'Need to change your profile information?',
JSON_ARRAY(
  'Login to your account',
  'Click on your name/avatar in top right corner',
  'Select "Edit Profile" from dropdown menu',
  'Update desired fields (name, phone, company, etc)',
  'Click "Save Changes" button',
  'Confirm the update notification'
),
JSON_ARRAY(
  JSON_OBJECT('question', 'Can I change my email address?', 'answer', 'Email changes require verification. Contact support for assistance'),
  JSON_OBJECT('question', 'Is my data secure?', 'answer', 'Yes, all data is encrypted with 256-bit SSL encryption'),
  JSON_OBJECT('question', 'How often can I update profile?', 'answer', 'Anytime you want without any limits')
),
TRUE);

-- KB Articles for Category: Product Info (ID=2)
INSERT INTO knowledge_articles (category_id, title, summary, problem_statement, resolution_steps, faqs, is_active) VALUES
(2, 'Product Features Overview',
'Complete overview of all available product features',
'What features does our product include?',
JSON_ARRAY(
  'Dashboard - Real-time analytics and metrics for tickets',
  'Ticket Management - Create, track, and manage support tickets',
  'User Management - Manage users, roles, and permissions',
  'Knowledge Base - Self-service help articles for customers',
  'Reports - Generate detailed reports and analytics',
  'API Integration - Connect external systems via REST API'
),
JSON_ARRAY(
  JSON_OBJECT('question', 'Are all features included in basic plan?', 'answer', 'Basic plan includes core features. Premium adds advanced options'),
  JSON_OBJECT('question', 'Can I upgrade anytime?', 'answer', 'Yes, upgrade or downgrade at any time with no penalties')
),
TRUE);

-- KB Articles for Category: How-to Guides (ID=3)
INSERT INTO knowledge_articles (category_id, title, summary, problem_statement, resolution_steps, faqs, is_active) VALUES
(3, 'Creating Your First Ticket',
'Quick step-by-step guide to create a support ticket',
'How do I create a new support ticket?',
JSON_ARRAY(
  'Click the "New Ticket" button on dashboard',
  'Select the Department and Queue that best describes your issue',
  'Choose the Category under the selected queue',
  'Enter a clear and concise title for your issue',
  'Describe your problem in detail in the description field',
  'Attach supporting files if needed (up to 5 files, 10MB each)',
  'Click "Submit Ticket" button to create',
  'You will receive confirmation email with ticket number'
),
JSON_ARRAY(
  JSON_OBJECT('question', 'Can I attach multiple files?', 'answer', 'Yes, up to 5 files per ticket, maximum 10MB per file'),
  JSON_OBJECT('question', 'How long does response take?', 'answer', 'Usually within 24 hours for regular tickets, 2 hours for urgent'),
  JSON_OBJECT('question', 'Can I edit ticket after submission?', 'answer', 'Limited editing available in first 1 hour after submission')
),
TRUE);

-- KB Articles for Category: Service Quality (ID=7)
INSERT INTO knowledge_articles (category_id, title, summary, problem_statement, resolution_steps, faqs, is_active) VALUES
(7, 'Service Level Agreement (SLA)',
'Understanding our service level guarantees and response times',
'What are your service level guarantees?',
JSON_ARRAY(
  'Priority 1 (Critical): Response within 2 hours, open 24/7',
  'Priority 2 (High): Response within 8 hours, business hours',
  'Priority 3 (Medium): Response within 24 hours, next business day',
  'Priority 4 (Low): Response within 48 hours, standard support',
  'Business hours support: Monday-Friday 9AM-6PM UTC',
  '99.9% uptime SLA for premium plans'
),
JSON_ARRAY(
  JSON_OBJECT('question', 'What if SLA is breached?', 'answer', 'Contact our manager for compensation discussion and credit'),
  JSON_OBJECT('question', 'Does SLA apply on weekends?', 'answer', 'Premium plans get 24/7 SLA support including weekends')
),
TRUE);

-- KB Articles for Category: Billing Issues (ID=8)
INSERT INTO knowledge_articles (category_id, title, summary, problem_statement, resolution_steps, faqs, is_active) VALUES
(8, 'Understanding Your Invoice',
'How to read and understand details on your invoice',
'I don''t understand my invoice. What do all the fields mean?',
JSON_ARRAY(
  'Invoice number - Unique identifier for reference and disputes',
  'Invoice date - Date the invoice was generated and issued',
  'Due date - Payment deadline (usually 30 days from invoice date)',
  'Itemized charges - Detailed breakdown of services and fees',
  'Total amount - Sum of all charges before taxes',
  'Taxes - GST/VAT and other applicable taxes',
  'Payment methods - Accepted payment options for your region',
  'Contact info - Support contact for billing questions'
),
JSON_ARRAY(
  JSON_OBJECT('question', 'Why does my bill vary each month?', 'answer', 'Usage-based pricing varies with your monthly consumption and features'),
  JSON_OBJECT('question', 'Can I request custom billing?', 'answer', 'Yes, contact our billing team for enterprise plans and agreements'),
  JSON_OBJECT('question', 'What payment methods do you accept?', 'answer', 'Credit card, bank transfer, PayPal, and online wallets')
),
TRUE);

-- KB Articles for Category: Frontend Bugs (ID=10)
INSERT INTO knowledge_articles (category_id, title, summary, problem_statement, resolution_steps, faqs, is_active) VALUES
(10, 'Troubleshooting UI Issues',
'Common UI and frontend issues with solutions',
'I''m experiencing visual glitches or buttons not responding',
JSON_ARRAY(
  'Clear browser cache completely (Ctrl+Shift+Del on Windows)',
  'Disable browser extensions temporarily to test',
  'Try accessing in incognito/private mode',
  'Update your browser to the latest version available',
  'Try a different browser (Chrome, Firefox, Safari, Edge)',
  'Check if JavaScript is enabled in browser settings',
  'Restart your browser completely',
  'Try from a different device to isolate the issue'
),
JSON_ARRAY(
  JSON_OBJECT('question', 'Works on mobile but not desktop?', 'answer', 'Try clearing cache or using different browser on desktop'),
  JSON_OBJECT('question', 'Buttons not responding?', 'answer', 'Usually due to browser cache - clear it and refresh page'),
  JSON_OBJECT('question', 'Pages load slowly?', 'answer', 'Check your internet connection speed and try refreshing')
),
TRUE);

-- KB Articles for Category: Performance (ID=12)
INSERT INTO knowledge_articles (category_id, title, summary, problem_statement, resolution_steps, faqs, is_active) VALUES
(12, 'Performance Optimization Tips',
'Ways to improve application performance and reduce loading time',
'The application is slow. How can I improve performance?',
JSON_ARRAY(
  'Enable caching in your browser settings for faster returns',
  'Use CDN for faster content delivery from nearest server',
  'Optimize database queries for faster data retrieval',
  'Compress and minify CSS, JavaScript and image assets',
  'Implement lazy loading for images and components',
  'Use pagination instead of loading all data at once',
  'Monitor and analyze performance metrics regularly',
  'Close unnecessary browser tabs and extensions'
),
JSON_ARRAY(
  JSON_OBJECT('question', 'What causes slow performance?', 'answer', 'Large data sets, slow internet, old browser, or server issues'),
  JSON_OBJECT('question', 'Will premium plan be faster?', 'answer', 'Yes, premium plans get priority servers and dedicated resources'),
  JSON_OBJECT('question', 'Can I optimize my queries?', 'answer', 'Yes, contact our technical team to analyze and optimize')
),
TRUE);

-- KB Articles for Category: Downtime (ID=14)
INSERT INTO knowledge_articles (category_id, title, summary, problem_statement, resolution_steps, faqs, is_active) VALUES
(14, 'System Status and Maintenance',
'Real-time system status and scheduled maintenance information',
'Is the system down? When is maintenance scheduled?',
JSON_ARRAY(
  'Check https://status.example.com for real-time system status',
  'Follow @SystemStatus on Twitter for instant updates',
  'Subscribe to email notifications for status changes',
  'Scheduled maintenance: Sundays 2-4 AM UTC (usually)',
  'Emergency maintenance: Variable schedule for critical issues',
  'All users notified 24 hours before scheduled maintenance',
  'Rollback procedures available if update causes issues',
  'Redundant systems minimize downtime impact'
),
JSON_ARRAY(
  JSON_OBJECT('question', 'Why is system down?', 'answer', 'Check our status page for latest information on incidents'),
  JSON_OBJECT('question', 'How is downtime prevented?', 'answer', 'We have redundant systems, backups, and monitoring'),
  JSON_OBJECT('question', 'When is next planned maintenance?', 'answer', 'Check notifications, status page, or email subscriptions')
),
TRUE);

-- KB Articles for Category: Refund Request (ID=19)
INSERT INTO knowledge_articles (category_id, title, summary, problem_statement, resolution_steps, faqs, is_active) VALUES
(19, 'Refund Policy and Process',
'Complete refund policy and step-by-step refund request process',
'How do I request a refund for my purchase?',
JSON_ARRAY(
  'Refunds available within 30 days of purchase date',
  'Visit your billing page and locate the order',
  'Click "Request Refund" button next to the order',
  'Select reason for refund from dropdown menu',
  'Add detailed comments explaining your request',
  'Review and submit request for our review',
  'Receive email response within 5 business days',
  'If approved, refund credited to original payment method within 10 days'
),
JSON_ARRAY(
  JSON_OBJECT('question', 'What''s the refund timeline?', 'answer', '30 days from purchase date. After 30 days, case-by-case basis'),
  JSON_OBJECT('question', 'Do I need to provide reason?', 'answer', 'Yes, helps us understand and improve our service'),
  JSON_OBJECT('question', 'How long do refunds take to process?', 'answer', '5-10 business days after manager approval'),
  JSON_OBJECT('question', 'Can I get refund after 30 days?', 'answer', 'Contact support@example.com for special requests')
),
TRUE);

-- ============================================
-- SUMMARY
-- ============================================
-- Created:
-- - 5 Departments
-- - 15 Queues (3 per department)
-- - 25 Categories (distributed across queues)
-- - 11 Knowledge Base Articles (with FAQs and resolution steps)
