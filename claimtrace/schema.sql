
-- ============================================
-- ClaimTrace: Complete Database Setup
-- ============================================

-- 1. Delete the old database completely
DROP DATABASE IF EXISTS claimtrace;

-- 2. Create the new database
CREATE DATABASE claimtrace
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

-- 3. Select the database
USE claimtrace;


-- ============================================
-- TABLE 1: USERS
-- ============================================

CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,

    name VARCHAR(100) NOT NULL,

    email VARCHAR(150) NOT NULL UNIQUE,

    password_hash VARCHAR(255) NOT NULL,

    role ENUM('user', 'admin')
        NOT NULL DEFAULT 'user',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- ============================================
-- TABLE 2: ITEMS
-- ============================================

CREATE TABLE items (
    id INT AUTO_INCREMENT PRIMARY KEY,

    finder_id INT NOT NULL,

    title VARCHAR(150) NOT NULL,

    category VARCHAR(50) NOT NULL,

    location_found VARCHAR(100) NOT NULL,

    date_found DATE NOT NULL,

    public_description TEXT NOT NULL,

    secret_details TEXT NOT NULL,

    item_image VARCHAR(255) NULL,

    status ENUM(
        'Pending',
        'Approved',
        'Claimed',
        'Returned'
    ) NOT NULL DEFAULT 'Pending',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_items_finder
        FOREIGN KEY (finder_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT unique_found_item
        UNIQUE (
            title,
            category,
            location_found,
            date_found
        )
);


-- ============================================
-- TABLE 3: CLAIMS
-- ============================================

CREATE TABLE claims (
    id INT AUTO_INCREMENT PRIMARY KEY,

    item_id INT NOT NULL,

    claimant_id INT NOT NULL,

    proof_description TEXT NOT NULL,

    status ENUM(
        'Pending',
        'Approved',
        'Rejected'
    ) NOT NULL DEFAULT 'Pending',

    admin_note TEXT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_claims_item
        FOREIGN KEY (item_id)
        REFERENCES items(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_claims_user
        FOREIGN KEY (claimant_id)
        REFERENCES users(id)
        ON DELETE CASCADE
);


-- ============================================
-- VERIFY DATABASE
-- ============================================

SHOW TABLES;

DESCRIBE users;

DESCRIBE items;

DESCRIBE claims;
