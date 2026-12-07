Create database Merhal1;
use Merhal1;

CREATE TABLE accounts (
account_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
username VARCHAR(30) NOT NULL,
password_hash VARCHAR(255) NULL,
role ENUM('registered_user', 'tour_guide', 'administrator') NOT NULL,
status ENUM('Active', 'Inactive', 'Deleted') NOT NULL DEFAULT 'Active',
session_version INT UNSIGNED NOT NULL DEFAULT 1,
failed_login_attempts INT UNSIGNED NOT NULL DEFAULT 0,
first_failed_attempt_at DATETIME NULL,
lockout_until DATETIME NULL,
deactivated_by ENUM('Self', 'Administrator') NULL,
deactivated_at DATETIME NULL,
created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
ON UPDATE CURRENT_TIMESTAMP,
deleted_at DATETIME NULL,

PRIMARY KEY (account_id),
UNIQUE KEY uq_accounts_username (username),
KEY idx_accounts_role_status (role, status),

    CONSTRAINT chk_accounts_status_fields CHECK (
        (
            status = 'Active'
            AND password_hash IS NOT NULL
            AND deactivated_by IS NULL
            AND deactivated_at IS NULL
            AND deleted_at IS NULL
        )
        OR (
            status = 'Inactive'
            AND password_hash IS NOT NULL
            AND deactivated_by IS NOT NULL
            AND deactivated_at IS NOT NULL
            AND deleted_at IS NULL
        )
        OR (
            status = 'Deleted'
            AND password_hash IS NULL
            AND deactivated_by IS NULL
            AND deactivated_at IS NULL
            AND deleted_at IS NOT NULL
        )
    )
) ENGINE = InnoDB
  DEFAULT CHARACTER SET = utf8mb4
  COLLATE = utf8mb4_0900_ai_ci;
  
  CREATE TABLE sessions (
    session_id VARCHAR(128) COLLATE utf8mb4_bin NOT NULL,
    expires INT UNSIGNED NOT NULL,
    data MEDIUMTEXT COLLATE utf8mb4_bin NOT NULL,

    PRIMARY KEY (session_id),
    INDEX idx_sessions_expires (expires)
) ENGINE = InnoDB
  DEFAULT CHARACTER SET = utf8mb4
  COLLATE = utf8mb4_0900_ai_ci;
  
CREATE TABLE cities (
    city_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    image_path VARCHAR(255) NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,
    deleted_at DATETIME NULL,

    active_name VARCHAR(100)
        GENERATED ALWAYS AS (
            CASE WHEN deleted_at IS NULL THEN name ELSE NULL END
        ) STORED,

    PRIMARY KEY (city_id),
    INDEX idx_cities_name (name),
    UNIQUE INDEX uq_cities_active_name (active_name),

    CONSTRAINT chk_cities_name CHECK (
        CHAR_LENGTH(name) BETWEEN 2 AND 100
        AND CHAR_LENGTH(name) = CHAR_LENGTH(TRIM(name))
    ),

    CONSTRAINT chk_cities_description_length CHECK (
        CHAR_LENGTH(description) BETWEEN 10 AND 2000
    )
) ENGINE = InnoDB
  DEFAULT CHARACTER SET = utf8mb4
  COLLATE = utf8mb4_0900_ai_ci;
  
  CREATE TABLE tourism_content (
    content_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    city_id INT UNSIGNED NOT NULL,
    content_type ENUM('Destination', 'Attraction', 'Event') NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    image_path VARCHAR(255) NOT NULL,
    location VARCHAR(300) NOT NULL,
    price_type ENUM('Free', 'Paid') NOT NULL,
    map_embed_url VARCHAR(2048) NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (content_id),

    INDEX idx_tourism_content_city_type_price
        (city_id, content_type, price_type),
    INDEX idx_tourism_content_name (name),

    CONSTRAINT fk_tourism_content_city
        FOREIGN KEY (city_id)
        REFERENCES cities (city_id)
        ON DELETE RESTRICT,

    CONSTRAINT chk_tourism_content_name_length
        CHECK (CHAR_LENGTH(TRIM(name)) BETWEEN 3 AND 100),
    CONSTRAINT chk_tourism_content_description_length
        CHECK (CHAR_LENGTH(TRIM(description)) BETWEEN 10 AND 2000),
    CONSTRAINT chk_tourism_content_location_length
        CHECK (CHAR_LENGTH(TRIM(location)) BETWEEN 3 AND 300)
) ENGINE = InnoDB
  DEFAULT CHARACTER SET = utf8mb4
  COLLATE = utf8mb4_0900_ai_ci;
  
  CREATE TABLE destinations (
    content_id INT UNSIGNED NOT NULL,
    opening_hours VARCHAR(200) NULL,

    PRIMARY KEY (content_id),

    CONSTRAINT fk_destinations_tourism_content
        FOREIGN KEY (content_id)
        REFERENCES tourism_content (content_id)
        ON DELETE CASCADE
) ENGINE = InnoDB
  DEFAULT CHARACTER SET = utf8mb4
  COLLATE = utf8mb4_0900_ai_ci;
  
  CREATE TABLE attractions (
    content_id INT UNSIGNED NOT NULL,
    opening_hours VARCHAR(200) NULL,

    PRIMARY KEY (content_id),

    CONSTRAINT fk_attractions_tourism_content
        FOREIGN KEY (content_id)
        REFERENCES tourism_content (content_id)
        ON DELETE CASCADE
) ENGINE = InnoDB
  DEFAULT CHARACTER SET = utf8mb4
  COLLATE = utf8mb4_0900_ai_ci;
  
  CREATE TABLE events (
    content_id INT UNSIGNED NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    start_time TIME NULL,
    end_time TIME NULL,

    PRIMARY KEY (content_id),

    INDEX idx_events_start_end_date (start_date, end_date),

    CONSTRAINT fk_events_tourism_content
        FOREIGN KEY (content_id)
        REFERENCES tourism_content (content_id)
        ON DELETE CASCADE,

    CONSTRAINT chk_events_date_order
        CHECK (end_date >= start_date),

    CONSTRAINT chk_events_time_pair
        CHECK (
            (start_time IS NULL AND end_time IS NULL)
            OR
            (start_time IS NOT NULL AND end_time IS NOT NULL)
        ),

    CONSTRAINT chk_events_time_of_day
        CHECK (
            (start_time IS NULL
                OR start_time BETWEEN '00:00:00' AND '23:59:59')
            AND
            (end_time IS NULL
                OR end_time BETWEEN '00:00:00' AND '23:59:59')
        ),

    CONSTRAINT chk_events_datetime_order
        CHECK (
            start_time IS NULL
            OR end_date > start_date
            OR (end_date = start_date AND end_time > start_time)
        )
) ENGINE = InnoDB
  DEFAULT CHARACTER SET = utf8mb4
  COLLATE = utf8mb4_0900_ai_ci;
  
  CREATE TABLE travel_plans (
    plan_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id INT UNSIGNED NOT NULL,
    name VARCHAR(100) NOT NULL,
    description VARCHAR(500) NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (plan_id),
    INDEX idx_travel_plans_user_start (user_id, start_date),

    CONSTRAINT fk_travel_plans_user
        FOREIGN KEY (user_id)
        REFERENCES accounts (account_id)
        ON DELETE RESTRICT,

    CONSTRAINT chk_travel_plans_name
        CHECK (
            CHAR_LENGTH(TRIM(name)) BETWEEN 3 AND 100
            AND CHAR_LENGTH(name) = CHAR_LENGTH(TRIM(name))
        ),

    CONSTRAINT chk_travel_plans_date_order
        CHECK (end_date >= start_date)
) ENGINE = InnoDB
  DEFAULT CHARACTER SET = utf8mb4
  COLLATE = utf8mb4_0900_ai_ci;
  
  CREATE TABLE travel_plan_items (
    plan_item_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    plan_id INT UNSIGNED NOT NULL,
    content_id INT UNSIGNED NOT NULL,
    visit_date DATE NOT NULL,
    display_order INT UNSIGNED NOT NULL,

    PRIMARY KEY (plan_item_id),

    UNIQUE INDEX uq_travel_plan_items_plan_content_date
        (plan_id, content_id, visit_date),

    INDEX idx_travel_plan_items_plan_date_order
        (plan_id, visit_date, display_order),

    INDEX idx_travel_plan_items_content
        (content_id),

    CONSTRAINT fk_travel_plan_items_plan
        FOREIGN KEY (plan_id)
        REFERENCES travel_plans (plan_id)
        ON DELETE CASCADE,

    CONSTRAINT fk_travel_plan_items_content
        FOREIGN KEY (content_id)
        REFERENCES tourism_content (content_id)
        ON DELETE CASCADE,

    CONSTRAINT chk_travel_plan_items_display_order
        CHECK (display_order >= 1)
) ENGINE = InnoDB
  DEFAULT CHARACTER SET = utf8mb4
  COLLATE = utf8mb4_0900_ai_ci;
  
  CREATE TABLE favorites (
    favorite_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id INT UNSIGNED NOT NULL,
    content_id INT UNSIGNED NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (favorite_id),

    UNIQUE INDEX uq_favorites_user_content (user_id, content_id),
    INDEX idx_favorites_content (content_id),

    CONSTRAINT fk_favorites_user
        FOREIGN KEY (user_id)
        REFERENCES accounts (account_id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_favorites_content
        FOREIGN KEY (content_id)
        REFERENCES tourism_content (content_id)
        ON DELETE CASCADE
) ENGINE = InnoDB
  DEFAULT CHARACTER SET = utf8mb4
  COLLATE = utf8mb4_0900_ai_ci;
  
  CREATE TABLE ratings_reviews (
    review_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id INT UNSIGNED NOT NULL,
    content_id INT UNSIGNED NOT NULL,
    rating TINYINT UNSIGNED NOT NULL,
    review_text VARCHAR(500) NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (review_id),

    UNIQUE INDEX uq_ratings_reviews_user_content (user_id, content_id),
    INDEX idx_ratings_reviews_content_created (content_id, created_at),

    CONSTRAINT chk_ratings_reviews_rating
        CHECK (rating BETWEEN 1 AND 5),

    CONSTRAINT fk_ratings_reviews_user
        FOREIGN KEY (user_id)
        REFERENCES accounts (account_id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_ratings_reviews_content
        FOREIGN KEY (content_id)
        REFERENCES tourism_content (content_id)
        ON DELETE CASCADE
) ENGINE = InnoDB
  DEFAULT CHARACTER SET = utf8mb4
  COLLATE = utf8mb4_0900_ai_ci;
  
  CREATE TABLE notifications (
    notification_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    recipient_id INT UNSIGNED NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (notification_id),

    INDEX idx_notifications_recipient_read_created
        (recipient_id, is_read, created_at),

    CONSTRAINT chk_notifications_is_read
        CHECK (is_read IN (0, 1)),

    CONSTRAINT fk_notifications_recipient
        FOREIGN KEY (recipient_id)
        REFERENCES accounts (account_id)
        ON DELETE RESTRICT
) ENGINE = InnoDB
  DEFAULT CHARACTER SET = utf8mb4
  COLLATE = utf8mb4_0900_ai_ci;
  
  CREATE TABLE review_moderation (
    moderation_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    review_id INT UNSIGNED NULL,
    administrator_id INT UNSIGNED NOT NULL,
    content_type ENUM('Destination', 'Attraction', 'Event') NOT NULL,
    content_name VARCHAR(100) NOT NULL,
    reason VARCHAR(500) NOT NULL,
    moderated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    notification_id INT UNSIGNED NULL,

    PRIMARY KEY (moderation_id),

    INDEX idx_review_moderation_review_date (review_id, moderated_at),
    INDEX idx_review_moderation_date (moderated_at),
    INDEX idx_review_moderation_administrator (administrator_id),
    INDEX idx_review_moderation_notification (notification_id),

    CONSTRAINT chk_review_moderation_reason
        CHECK (
            CHAR_LENGTH(TRIM(reason)) BETWEEN 3 AND 500
            AND CHAR_LENGTH(reason) = CHAR_LENGTH(TRIM(reason))
        ),

    CONSTRAINT fk_review_moderation_review
        FOREIGN KEY (review_id)
        REFERENCES ratings_reviews (review_id)
        ON DELETE SET NULL,

    CONSTRAINT fk_review_moderation_administrator
        FOREIGN KEY (administrator_id)
        REFERENCES accounts (account_id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_review_moderation_notification
        FOREIGN KEY (notification_id)
        REFERENCES notifications (notification_id)
        ON DELETE SET NULL
) ENGINE = InnoDB
  DEFAULT CHARACTER SET = utf8mb4
  COLLATE = utf8mb4_0900_ai_ci;
  
  CREATE TABLE tour_guide_profiles (
    guide_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    account_id INT UNSIGNED NOT NULL,
    display_name VARCHAR(100) NOT NULL,
    biography VARCHAR(1000) NULL,
    license_number VARCHAR(50) NULL,
    qualifications VARCHAR(500) NULL,
    image_path VARCHAR(255) NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,
    deleted_at DATETIME NULL,

    PRIMARY KEY (guide_id),
    UNIQUE INDEX uq_tour_guide_profiles_account (account_id),
    UNIQUE INDEX uq_tour_guide_profiles_license (license_number),
    INDEX idx_tour_guide_profiles_display_name (display_name),

    CONSTRAINT fk_tour_guide_profiles_account
        FOREIGN KEY (account_id)
        REFERENCES accounts (account_id)
        ON DELETE RESTRICT
) ENGINE = InnoDB
  DEFAULT CHARACTER SET = utf8mb4
  COLLATE = utf8mb4_0900_ai_ci;
  
  CREATE TABLE languages (
    language_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    name VARCHAR(50) NOT NULL,

    PRIMARY KEY (language_id),
    UNIQUE INDEX uq_languages_name (name),

    CONSTRAINT chk_languages_name CHECK (
        CHAR_LENGTH(TRIM(name)) BETWEEN 1 AND 50
        AND CHAR_LENGTH(name) = CHAR_LENGTH(TRIM(name))
    )
) ENGINE = InnoDB
  DEFAULT CHARACTER SET = utf8mb4
  COLLATE = utf8mb4_0900_ai_ci;

INSERT INTO languages (name) VALUES
    ('Arabic'),
    ('English'),
    ('French'),
    ('Spanish'),
    ('Chinese'),
    ('Urdu'),
    ('Turkish');
    
    CREATE TABLE tour_guide_languages (
    guide_id INT UNSIGNED NOT NULL,
    language_id INT UNSIGNED NOT NULL,

    PRIMARY KEY (guide_id, language_id),
    INDEX idx_tour_guide_languages_language_guide (language_id, guide_id),

    CONSTRAINT fk_tour_guide_languages_guide
        FOREIGN KEY (guide_id)
        REFERENCES tour_guide_profiles (guide_id)
        ON DELETE CASCADE,

    CONSTRAINT fk_tour_guide_languages_language
        FOREIGN KEY (language_id)
        REFERENCES languages (language_id)
        ON DELETE RESTRICT
) ENGINE = InnoDB
  DEFAULT CHARACTER SET = utf8mb4
  COLLATE = utf8mb4_0900_ai_ci;
  
  CREATE TABLE tour_guide_services (
    service_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    guide_id INT UNSIGNED NOT NULL,
    city_id INT UNSIGNED NOT NULL,
    name VARCHAR(100) NOT NULL,
    description VARCHAR(1000) NOT NULL,
    service_type ENUM(
        'Historical Tours',
        'Cultural Tours',
        'Nature Tours',
        'Adventure Tours',
        'City Tours',
        'Other'
    ) NOT NULL,
    duration_minutes SMALLINT UNSIGNED NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    status ENUM('Active', 'Deleted') NOT NULL DEFAULT 'Active',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,
    deleted_at DATETIME NULL,
    active_name VARCHAR(100) GENERATED ALWAYS AS (
        CASE WHEN status = 'Active' THEN name ELSE NULL END
    ) STORED,

    PRIMARY KEY (service_id),

    INDEX idx_tour_guide_services_guide_status (guide_id, status),
    INDEX idx_tour_guide_services_city_type_status (city_id, service_type, status),
    UNIQUE INDEX uq_tour_guide_services_guide_active_name (guide_id, active_name),

    CONSTRAINT fk_tour_guide_services_guide
        FOREIGN KEY (guide_id)
        REFERENCES tour_guide_profiles (guide_id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_tour_guide_services_city
        FOREIGN KEY (city_id)
        REFERENCES cities (city_id)
        ON DELETE RESTRICT,

    CONSTRAINT chk_tour_guide_services_name
        CHECK (
            CHAR_LENGTH(TRIM(name)) BETWEEN 3 AND 100
            AND CHAR_LENGTH(name) = CHAR_LENGTH(TRIM(name))
        ),

    CONSTRAINT chk_tour_guide_services_description
        CHECK (CHAR_LENGTH(TRIM(description)) BETWEEN 10 AND 1000),

    CONSTRAINT chk_tour_guide_services_duration
        CHECK (duration_minutes BETWEEN 15 AND 10080),

    CONSTRAINT chk_tour_guide_services_price
        CHECK (price >= 0),

    CONSTRAINT chk_tour_guide_services_status
        CHECK (
            (status = 'Active' AND deleted_at IS NULL)
            OR (status = 'Deleted' AND deleted_at IS NOT NULL)
        )
) ENGINE = InnoDB
  DEFAULT CHARACTER SET = utf8mb4
  COLLATE = utf8mb4_0900_ai_ci;
  
  CREATE TABLE guide_availability (
    availability_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    guide_id INT UNSIGNED NOT NULL,
    start_datetime DATETIME NOT NULL,
    end_datetime DATETIME NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (availability_id),
    INDEX idx_guide_availability_guide_start_end
        (guide_id, start_datetime, end_datetime),

    CONSTRAINT fk_guide_availability_guide
        FOREIGN KEY (guide_id)
        REFERENCES tour_guide_profiles (guide_id)
        ON DELETE RESTRICT,

    CONSTRAINT chk_guide_availability_datetime_order
        CHECK (end_datetime > start_datetime)
) ENGINE=InnoDB
  DEFAULT CHARACTER SET=utf8mb4
  COLLATE=utf8mb4_0900_ai_ci;
  
  CREATE TABLE service_requests (
    request_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id INT UNSIGNED NOT NULL,
    guide_id INT UNSIGNED NOT NULL,
    service_id INT UNSIGNED NOT NULL,

    service_name VARCHAR(100) NOT NULL,
    service_description VARCHAR(1000) NOT NULL,
    service_type ENUM(
        'Historical Tours',
        'Cultural Tours',
        'Nature Tours',
        'Adventure Tours',
        'City Tours',
        'Other'
    ) NOT NULL,
    city_name VARCHAR(100) NOT NULL,
    service_price DECIMAL(10,2) NOT NULL,

    duration_minutes SMALLINT UNSIGNED NOT NULL,
    start_datetime DATETIME NOT NULL,
    end_datetime DATETIME NOT NULL,
    notes VARCHAR(500) NULL,

    status ENUM('Pending', 'Accepted', 'Rejected', 'Cancelled')
        NOT NULL DEFAULT 'Pending',
    rejection_reason VARCHAR(500) NULL,
    submitted_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (request_id),
    INDEX idx_service_requests_guide_status_time
        (guide_id, status, start_datetime, end_datetime),
    INDEX idx_service_requests_user_submitted
        (user_id, submitted_at),
    INDEX idx_service_requests_service_status_end
        (service_id, status, end_datetime),
    INDEX idx_service_requests_status_start
        (status, start_datetime),

    CONSTRAINT fk_service_requests_user
        FOREIGN KEY (user_id) REFERENCES accounts (account_id)
        ON DELETE RESTRICT,
    CONSTRAINT fk_service_requests_guide
        FOREIGN KEY (guide_id) REFERENCES tour_guide_profiles (guide_id)
        ON DELETE RESTRICT,
    CONSTRAINT fk_service_requests_service
        FOREIGN KEY (service_id) REFERENCES tour_guide_services (service_id)
        ON DELETE RESTRICT,

    CONSTRAINT chk_service_requests_price
        CHECK (service_price >= 0),
    CONSTRAINT chk_service_requests_duration
        CHECK (duration_minutes BETWEEN 15 AND 10080),
    CONSTRAINT chk_service_requests_end_datetime
        CHECK (
            end_datetime = DATE_ADD(start_datetime, INTERVAL duration_minutes MINUTE)
        ),
    CONSTRAINT chk_service_requests_rejection_reason
        CHECK (status = 'Rejected' OR rejection_reason IS NULL)
) ENGINE=InnoDB
  DEFAULT CHARACTER SET=utf8mb4
  COLLATE=utf8mb4_0900_ai_ci;