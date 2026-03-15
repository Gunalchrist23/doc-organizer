/*
  # Smart Document Organizer - Initial Schema

  ## Overview
  Creates the foundational database structure for the document management system.

  ## New Tables
  
  ### `categories`
  Stores document categories for organization
  - `id` (uuid, primary key) - Unique category identifier
  - `name` (text, unique) - Category name (e.g., "Personal ID", "Education")
  - `icon` (text) - Icon name for UI display
  - `color` (text) - Color code for category display
  - `created_at` (timestamptz) - Record creation timestamp

  ### `documents`
  Stores document metadata and references
  - `id` (uuid, primary key) - Unique document identifier
  - `user_id` (uuid, foreign key) - Reference to auth.users
  - `document_name` (text) - User-defined document name
  - `category_id` (uuid, foreign key) - Reference to categories
  - `file_url` (text) - Storage path to the document file
  - `file_type` (text) - MIME type (e.g., application/pdf)
  - `file_size` (bigint) - File size in bytes
  - `expiry_date` (date) - Optional expiry date for the document
  - `extracted_text` (text) - OCR extracted text for search
  - `created_at` (timestamptz) - Upload timestamp
  - `updated_at` (timestamptz) - Last modification timestamp

  ## Security
  
  ### Row Level Security (RLS)
  - Enabled on all tables
  - Categories: Public read access, no write access for users
  - Documents: Users can only access their own documents
  
  ### Policies
  1. Categories:
     - Anyone can view categories
  
  2. Documents:
     - Users can view only their own documents
     - Users can insert documents for themselves
     - Users can update only their own documents
     - Users can delete only their own documents

  ## Notes
  - Default categories are pre-populated for immediate use
  - All timestamps use timestamptz for timezone awareness
  - Foreign key constraints ensure data integrity
*/

-- Create categories table
CREATE TABLE IF NOT EXISTS categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  icon text NOT NULL DEFAULT 'folder',
  color text NOT NULL DEFAULT '#3B82F6',
  created_at timestamptz DEFAULT now()
);

-- Create documents table
CREATE TABLE IF NOT EXISTS documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  document_name text NOT NULL,
  category_id uuid REFERENCES categories(id) ON DELETE SET NULL,
  file_url text NOT NULL,
  file_type text NOT NULL,
  file_size bigint DEFAULT 0,
  expiry_date date,
  extracted_text text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;

-- Categories policies (read-only for all authenticated users)
CREATE POLICY "Anyone can view categories"
  ON categories
  FOR SELECT
  TO authenticated
  USING (true);

-- Documents policies
CREATE POLICY "Users can view own documents"
  ON documents
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own documents"
  ON documents
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own documents"
  ON documents
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own documents"
  ON documents
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_documents_user_id ON documents(user_id);
CREATE INDEX IF NOT EXISTS idx_documents_category_id ON documents(category_id);
CREATE INDEX IF NOT EXISTS idx_documents_expiry_date ON documents(expiry_date);
CREATE INDEX IF NOT EXISTS idx_documents_created_at ON documents(created_at DESC);

-- Create full-text search index on extracted_text
CREATE INDEX IF NOT EXISTS idx_documents_extracted_text ON documents USING gin(to_tsvector('english', COALESCE(extracted_text, '')));

-- Insert default categories
INSERT INTO categories (name, icon, color) VALUES
  ('Personal ID', 'id-card', '#EF4444'),
  ('Education', 'graduation-cap', '#3B82F6'),
  ('Financial', 'wallet', '#10B981'),
  ('Insurance', 'shield', '#F59E0B'),
  ('Medical', 'heart-pulse', '#EC4899'),
  ('Other', 'folder', '#6B7280')
ON CONFLICT (name) DO NOTHING;

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-update updated_at
CREATE TRIGGER update_documents_updated_at
  BEFORE UPDATE ON documents
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();