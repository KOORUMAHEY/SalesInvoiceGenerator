ALTER TABLE company_info ADD COLUMN gst_number VARCHAR(15);
ALTER TABLE company_info ADD COLUMN bank_name VARCHAR(100);
ALTER TABLE company_info ADD COLUMN account_no VARCHAR(20);
ALTER TABLE company_info ADD COLUMN ifsc_code VARCHAR(11);
ALTER TABLE customers ADD COLUMN gst_number VARCHAR(15);