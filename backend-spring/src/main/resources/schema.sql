CREATE DATABASE IF NOT EXISTS credit_tracker CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE credit_tracker;

CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    shop_name VARCHAR(160) NOT NULL,
    owner_name VARCHAR(120) NOT NULL,
    email VARCHAR(160) NOT NULL UNIQUE,
    phone VARCHAR(30) NOT NULL UNIQUE,
    preferred_language VARCHAR(8) NOT NULL DEFAULT 'en',
    upi_id VARCHAR(120) NOT NULL,
    created_at DATETIME NOT NULL
);

CREATE TABLE IF NOT EXISTS customers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    customer_code VARCHAR(32) NOT NULL UNIQUE,
    name VARCHAR(140) NOT NULL,
    phone VARCHAR(30) NOT NULL UNIQUE,
    email VARCHAR(160) NOT NULL,
    product_purchased VARCHAR(220) NOT NULL,
    category VARCHAR(80) NOT NULL DEFAULT 'General Retail',
    total_credit DECIMAL(12, 2) NOT NULL,
    amount_paid DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    remaining_balance DECIMAL(12, 2) NOT NULL,
    initial_payment_status VARCHAR(24) NOT NULL,
    purchase_date DATE NOT NULL,
    monthly_due_day INT NOT NULL,
    statement_token VARCHAR(64) NOT NULL UNIQUE,
    created_at DATETIME NOT NULL,
    CONSTRAINT fk_customer_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS transactions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    customer_id BIGINT NOT NULL,
    transaction_type VARCHAR(32) NOT NULL,
    payment_mode VARCHAR(32) NOT NULL,
    amount DECIMAL(12, 2) NOT NULL,
    balance_after DECIMAL(12, 2) NOT NULL,
    reference_note VARCHAR(255) NOT NULL,
    transaction_date DATETIME NOT NULL,
    CONSTRAINT fk_tx_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_tx_customer FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS reminders (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    customer_id BIGINT NOT NULL,
    due_date DATE NOT NULL,
    due_amount DECIMAL(12, 2) NOT NULL,
    status VARCHAR(24) NOT NULL,
    channel VARCHAR(24) NOT NULL DEFAULT 'WhatsApp',
    language VARCHAR(8) NOT NULL DEFAULT 'en',
    message_text TEXT NOT NULL,
    sent_at DATETIME NULL,
    created_at DATETIME NOT NULL,
    CONSTRAINT uk_reminder_customer_due UNIQUE (customer_id, due_date),
    CONSTRAINT fk_reminder_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_reminder_customer FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
);
