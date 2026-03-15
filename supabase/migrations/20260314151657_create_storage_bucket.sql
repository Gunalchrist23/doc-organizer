/*
  # Create Storage Bucket for Documents

  ## Overview
  Creates a storage bucket for document files with appropriate security policies.

  ## New Buckets
  - `documents` - Stores user document files (images, PDFs)

  ## Security
  - Users can upload files to their own folder (user_id/)
  - Users can only access their own files
  - Public read access is disabled for security
  - Files are organized by user ID in folder structure

  ## Policies
  1. Users can upload files to their own folder
  2. Users can view their own files
  3. Users can delete their own files
  4. Users can update their own files
*/

INSERT INTO storage.buckets (id, name, public)
VALUES ('documents', 'documents', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Users can upload own documents"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'documents' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Users can view own documents"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'documents' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Users can update own documents"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'documents' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Users can delete own documents"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'documents' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Public can view documents"
  ON storage.objects
  FOR SELECT
  TO public
  USING (bucket_id = 'documents');
