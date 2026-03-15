import { useEffect, useState } from 'react';
import { FileText, Clock, Upload as UploadIcon, AlertCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Layout } from '../components/Layout';

interface Stats {
  total: number;
  expiringSoon: number;
  recentCount: number;
}

interface RecentDocument {
  id: string;
  document_name: string;
  created_at: string;
  category: { name: string; color: string } | null;
}

export function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<Stats>({ total: 0, expiringSoon: 0, recentCount: 0 });
  const [recentDocs, setRecentDocs] = useState<RecentDocument[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, [user]);

  const loadDashboardData = async () => {
    if (!user) return;

    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);

    const { data: allDocs } = await supabase
      .from('documents')
      .select('id, expiry_date')
      .eq('user_id', user.id);

    const { data: expiringDocs } = await supabase
      .from('documents')
      .select('id')
      .eq('user_id', user.id)
      .not('expiry_date', 'is', null)
      .lte('expiry_date', thirtyDaysFromNow.toISOString().split('T')[0]);

    const { data: recent } = await supabase
      .from('documents')
      .select('id, document_name, created_at, category:categories(name, color)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(5);

    setStats({
      total: allDocs?.length || 0,
      expiringSoon: expiringDocs?.length || 0,
      recentCount: recent?.length || 0,
    });

    setRecentDocs(recent || []);
    setLoading(false);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const handleDocumentClick = (docId: string) => {
    window.dispatchEvent(new CustomEvent('navigate', { detail: 'document', state: { id: docId } }));
  };

  if (loading) {
    return (
      <Layout currentPage="dashboard">
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Loading dashboard...</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout currentPage="dashboard">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
          <p className="text-gray-600">Overview of your document collection</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <FileText className="w-6 h-6 text-blue-600" />
              </div>
            </div>
            <p className="text-gray-600 text-sm mb-1">Total Documents</p>
            <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <AlertCircle className="w-6 h-6 text-orange-600" />
              </div>
            </div>
            <p className="text-gray-600 text-sm mb-1">Expiring Soon</p>
            <p className="text-3xl font-bold text-gray-900">{stats.expiringSoon}</p>
            <p className="text-xs text-gray-500 mt-1">Next 30 days</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <Clock className="w-6 h-6 text-green-600" />
              </div>
            </div>
            <p className="text-gray-600 text-sm mb-1">Recent Uploads</p>
            <p className="text-3xl font-bold text-gray-900">{stats.recentCount}</p>
            <p className="text-xs text-gray-500 mt-1">Last 5 documents</p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Recently Uploaded</h2>
            <button
              onClick={() => window.dispatchEvent(new CustomEvent('navigate', { detail: 'upload' }))}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
            >
              <UploadIcon className="w-4 h-4" />
              Upload New
            </button>
          </div>

          {recentDocs.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600 mb-4">No documents yet</p>
              <button
                onClick={() => window.dispatchEvent(new CustomEvent('navigate', { detail: 'upload' }))}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                Upload Your First Document
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {recentDocs.map((doc) => (
                <button
                  key={doc.id}
                  onClick={() => handleDocumentClick(doc.id)}
                  className="w-full flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors text-left"
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <FileText className="w-5 h-5 text-gray-400 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 truncate">{doc.document_name}</p>
                      <div className="flex items-center gap-2 mt-1">
                        {doc.category && (
                          <span
                            className="text-xs px-2 py-1 rounded-full"
                            style={{
                              backgroundColor: `${doc.category.color}20`,
                              color: doc.category.color,
                            }}
                          >
                            {doc.category.name}
                          </span>
                        )}
                        <span className="text-xs text-gray-500">{formatDate(doc.created_at)}</span>
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
