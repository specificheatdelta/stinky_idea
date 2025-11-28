-- Create users table
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    first_name VARCHAR(255) NOT NULL,
    last_initial VARCHAR(1) NOT NULL,
    phone_number VARCHAR(20),
    life_goal TEXT NOT NULL,
    date_to_hit_goal DATE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create index on id for faster lookups (already indexed as primary key, but explicit for clarity)
-- Create index on date_to_hit_goal for potential date-based queries
CREATE INDEX IF NOT EXISTS idx_users_date_to_hit_goal ON users(date_to_hit_goal);

-- Add comment to table
COMMENT ON TABLE users IS 'User records with life goals and target dates';


