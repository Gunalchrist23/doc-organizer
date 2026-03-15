import { useState, useEffect } from 'react';
import { User, Database, Trash2, AlertCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Layout } from '../components/Layout';

export function Settings() {
  const { user } = useAuth();
  const [documentCount, setDocumentCount] = useState(0);
  const [totalSize, setTotalSize] = useState(0);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    loadStats();
  }, [user]);

  const loadStats = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('documents')
      .select('file_size')
      .eq('user_id', user.id);

    if (data) {
      setDocumentCount(data.length);
      setTotalSize(data.reduce((sum, doc) => sum + (doc.file_size || 0), 0));
    }

    setLoading(false);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  const handleDeleteAllDocuments = async () => {
    if (
      !confirm(
        'Are you sure you want to delete ALL your documents? This action cannot be undone.'
      )
    ) {
      return;
    }

    if (!confirm('This is your final warning. All documents will be permanently deleted.')) {
      return;
    }

    setDeleting(true);

    try {
      const { data: docs } = await supabase
        .from('documents')
        .select('file_url')
        .eq('user_id', user!.id);

      if (docs && docs.length > 0) {
        const filePaths = docs
          .map((doc) => doc.file_url.split('/documents/')[1])
          .filter((path) => path);

        if (filePaths.length > 0) {
          await supabase.storage.from('documents').remove(filePaths);
        }
      }

      const { error } = await supabase.from('documents').delete().eq('user_id', user!.id);

      if (error) throw error;

      alert('All documents have been deleted successfully.');
      loadStats();
    } catch (error) {
      console.error('Error deleting documents:', error);
      alert('Failed to delete documents. Please try again.');
    }

    setDeleting(false);
  };

  return (
    <Layout currentPage="settings">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Settings</h1>
          <p className="text-gray-600">Manage your account and preferences</p>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <User className="w-5 h-5 text-blue-600" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900">Account Information</h2>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-500 mb-1">Email</p>
                <p className="font-medium text-gray-900">{user?.email}</p>
              </div>

              <div>
                <p className="text-sm text-gray-500 mb-1">User ID</p>
                <p className="font-mono text-sm text-gray-900">{user?.id}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <Database className="w-5 h-5 text-green-600" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900">Storage Usage</h2>
            </div>

            {loading ? (
              <div className="text-center py-8">
                <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-gray-600">Loading...</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-sm text-gray-500 mb-1">Total Documents</p>
                  <p className="text-2xl font-bold text-gray-900">{documentCount}</p>
                </div>

                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-sm text-gray-500 mb-1">Storage Used</p>
                  <p className="text-2xl font-bold text-gray-900">{formatFileSize(totalSize)}</p>
                </div>
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-red-200 p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                <AlertCircle className="w-5 h-5 text-red-600" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900">Danger Zone</h2>
            </div>

            <div className="space-y-4">
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-start gap-3 mb-4">
                  <Trash2 className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">Delete All Documents</h3>
                    <p className="text-sm text-gray-600">
                      Permanently delete all your documents. This action cannot be undone.
                    </p>
                  </div>
                </div>

                <button
                  onClick={handleDeleteAllDocuments}
                  disabled={deleting || documentCount === 0}
                  className="w-full sm:w-auto px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                >
                  {deleting ? 'Deleting...' : 'Delete All Documents'}
                </button>
              </div>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">About Smart Document Organizer</h3>
                <p className="text-sm text-gray-600">
                  Version 1.0.0 - Securely manage your important documents with OCR text extraction,
                  smart categorization, and expiry reminders.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
