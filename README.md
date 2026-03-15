# Smart Document Organizer

A secure full-stack web application for scanning, uploading, storing, and organizing important personal documents like Aadhaar, PAN, passport, certificates, insurance, and more.

## Features

### Core Functionality
- **User Authentication**: Secure sign up, login, and password reset
- **Document Upload**: Upload images or PDFs, or scan documents using your camera
- **Smart Categorization**: Automatically categorize documents into Personal ID, Education, Financial, Insurance, Medical, and Other
- **Document Viewer**: View document previews, edit details, add expiry dates, download, and delete documents
- **OCR Text Extraction**: Automatically extract text from uploaded images for searchability
- **Smart Search**: Search documents by name, category, or extracted text content
- **Expiry Reminders**: Track document expiry dates and get notified when documents are expiring soon
- **Secure Storage**: All documents are stored securely with user-specific access controls

### Pages
1. **Login Page**: Secure authentication with password reset
2. **Signup Page**: New user registration
3. **Dashboard**: Overview with statistics (total documents, expiring soon, recent uploads)
4. **Upload Page**: Upload files or use camera to scan documents
5. **Document Detail Page**: View, edit, download, or delete individual documents
6. **Search Page**: Advanced search with category filters
7. **Settings Page**: Account information and storage usage

## Tech Stack

### Frontend
- React 18 with TypeScript
- Tailwind CSS for styling
- Lucide React for icons
- Vite for build tooling
- Tesseract.js for OCR text extraction

### Backend
- Supabase for:
  - Authentication (email/password)
  - PostgreSQL database
  - Storage (document files)
  - Row Level Security (RLS)

## Database Schema

### Tables

#### `categories`
- `id` (uuid, primary key)
- `name` (text, unique)
- `icon` (text)
- `color` (text)
- `created_at` (timestamptz)

#### `documents`
- `id` (uuid, primary key)
- `user_id` (uuid, foreign key to auth.users)
- `document_name` (text)
- `category_id` (uuid, foreign key to categories)
- `file_url` (text)
- `file_type` (text)
- `file_size` (bigint)
- `expiry_date` (date, nullable)
- `extracted_text` (text, nullable)
- `created_at` (timestamptz)
- `updated_at` (timestamptz)

### Storage
- **Bucket**: `documents`
- **Structure**: Files organized by user ID (`{user_id}/{timestamp}.{ext}`)
- **Access**: Users can only access their own documents

## Security

- Row Level Security (RLS) enabled on all tables
- Users can only access their own documents
- Secure file storage with user-specific policies
- Authentication required for all protected routes
- No cross-user data access

## Getting Started

### Prerequisites
- Node.js 18+ installed
- npm or yarn package manager

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. The Supabase credentials are already configured in the `.env` file

4. Start the development server:
   ```bash
   npm run dev
   ```

5. Open your browser and navigate to the local development URL shown in the terminal

### Building for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

### Running Linter

```bash
npm run lint
```

### Type Checking

```bash
npm run typecheck
```

## Usage Guide

### Creating an Account
1. Click "Sign up" on the login page
2. Enter your email and password (minimum 6 characters)
3. Click "Create Account"
4. You'll be automatically logged in

### Uploading Documents
1. Navigate to the "Upload" page from the sidebar
2. Either:
   - Click to upload a file (PDF, JPG, PNG)
   - Or click "Use Camera" to scan a document
3. Enter document details:
   - Document name
   - Category
   - Expiry date (optional)
4. Click "Upload Document"
5. The system will automatically extract text from images using OCR

### Viewing Documents
1. Go to the Dashboard to see recent uploads
2. Click on any document to view details
3. From the detail page you can:
   - View the document preview
   - Edit document name, category, or expiry date
   - Download the document
   - Delete the document
   - See extracted text (for images)

### Searching Documents
1. Navigate to the "Search" page
2. Type in the search box to find documents by name or content
3. Use category filters to narrow down results
4. Click on any document to view details

### Managing Expiry Dates
1. When uploading or editing a document, set an expiry date
2. The Dashboard shows documents expiring in the next 30 days
3. Documents with upcoming expiry dates are highlighted

## Project Structure

```
src/
├── components/          # Reusable components
│   ├── Layout.tsx      # Main layout with sidebar
│   └── ProtectedRoute.tsx
├── contexts/           # React contexts
│   └── AuthContext.tsx # Authentication context
├── lib/                # Library configurations
│   ├── supabase.ts    # Supabase client
│   └── database.types.ts
├── pages/              # Page components
│   ├── Login.tsx
│   ├── Signup.tsx
│   ├── Dashboard.tsx
│   ├── Upload.tsx
│   ├── Search.tsx
│   ├── Settings.tsx
│   └── DocumentDetail.tsx
├── App.tsx            # Main app component with routing
├── main.tsx          # Entry point
└── index.css         # Global styles
```

## Features in Detail

### OCR Text Extraction
- Automatically extracts text from uploaded images
- Uses Tesseract.js for client-side OCR
- Extracted text is stored in the database
- Enables full-text search across document content

### Camera Scanning
- Access device camera to scan documents
- Capture photos directly in the app
- Automatic conversion to files for upload
- Works on mobile and desktop devices

### Responsive Design
- Mobile-first design approach
- Sidebar navigation with mobile menu
- Optimized for all screen sizes
- Touch-friendly interface

### Security Features
- Password-based authentication
- Secure session management
- Row Level Security (RLS) policies
- User-specific file storage
- No cross-user data access

## Support

For issues or questions, please check the following:
- Ensure you have a stable internet connection
- Verify Supabase credentials are correct
- Check browser console for errors
- Ensure you're using a modern browser (Chrome, Firefox, Safari, Edge)

## License

This project is built for educational and personal use.
