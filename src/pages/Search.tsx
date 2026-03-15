import { useState, useEffect } from 'react';
import { Search as SearchIcon, FileText, Filter, X } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Layout } from '../components/Layout';

interface Document {
  id: string;
  document_name: string;
  file_type: string;
  created_at: string;
  expiry_date: string | null;
  category: { name: string; color: string } | null;
}

interface Category {
  id: string;
  name: string;
  color: string;
}

export function Search() {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [documents, setDocuments] = useState<Document[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    loadCategories();
    searchDocuments();
  }, [user]);

  useEffect(() => {
    const delaySearch = setTimeout(() => {
      searchDocuments();
    }, 300);

    return () => clearTimeout(delaySearch);
  }, [searchQuery, selectedCategory]);

  const loadCategories = async () => {
    const { data } = await supabase
      .from('categories')
      .select('id, name, color')
      .order('name');

    if (data) {
      setCategories(data);
    }
  };

  const searchDocuments = async () => {
    if (!user) return;

    setLoading(true);

    let query = supabase
      .from('documents')
      .select('id, document_name, file_type, created_at, expiry_date, category:categories(name, color)')
      .eq('user_id', user.id);

    if (selectedCategory) {
      query = query.eq('category_id', selectedCategory);
    }

    if (searchQuery) {
      query = query.or(
        `document_name.ilike.%${searchQuery}%,extracted_text.ilike.%${searchQuery}%`
      );
    }

    query = query.order('created_at', { ascending: false });

    const { data, error } = await query;

    if (error) {
      console.error('Search error:', error);
    } else {
      setDocuments(data as Document[]);
    }

    setLoading(false);
  };

  const handleDocumentClick = (docId: string) => {
    window.dispatchEvent(new CustomEvent('navigate', { detail: 'document', state: { id: docId } }));
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('');
  };

  return (
    <Layout currentPage="search">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Search Documents</h1>
          <p className="text-gray-600">Find your documents by name or content</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by document name or content..."
                className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center justify-center gap-2 px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium"
            >
              <Filter className="w-5 h-5" />
              Filters
              {selectedCategory && (
                <span className="w-2 h-2 bg-blue-600 rounded-full"></span>
              )}
            </button>
          </div>

          {showFilters && (
            <div className="mt-4 pt-4 border-t border-gray-200">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-medium text-gray-900">Filter by Category</h3>
                {selectedCategory && (
                  <button
                    onClick={clearFilters}
                    className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                  >
                    Clear Filters
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {categories.map((category) => (
                  <button
                    key={category.id}
                    onClick={() =>
                      setSelectedCategory(
                        selectedCategory === category.id ? '' : category.id
                      )
                    }
                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                      selectedCategory === category.id
                        ? 'text-white'
                        : 'border border-gray-300 hover:bg-gray-50'
                    }`}
                    style={
                      selectedCategory === category.id
                        ? { backgroundColor: category.color }
                        : {}
                    }
                  >
                    {category.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          {loading ? (
            <div className="p-12 text-center">
              <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-600">Searching...</p>
            </div>
          ) : documents.length === 0 ? (
            <div className="p-12 text-center">
              <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600 mb-2">No documents found</p>
              {(searchQuery || selectedCategory) && (
                <button
                  onClick={clearFilters}
                  className="text-blue-600 hover:text-blue-700 font-medium"
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {documents.map((doc) => (
                <button
                  key={doc.id}
                  onClick={() => handleDocumentClick(doc.id)}
                  className="w-full flex items-center justify-between p-6 hover:bg-gray-50 transition-colors text-left"
                >
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <FileText className="w-6 h-6 text-gray-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-900 mb-1 truncate">
                        {doc.document_name}
                      </p>
                      <div className="flex items-center gap-3 flex-wrap">
                        {doc.category && (
                          <span
                            className="text-xs px-2 py-1 rounded-full font-medium"
                            style={{
                              backgroundColor: `${doc.category.color}20`,
                              color: doc.category.color,
                            }}
                          >
                            {doc.category.name}
                          </span>
                        )}
                        <span className="text-sm text-gray-500">
                          Uploaded {formatDate(doc.created_at)}
                        </span>
                        {doc.expiry_date && (
                          <span className="text-sm text-gray-500">
                            Expires {formatDate(doc.expiry_date)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {documents.length > 0 && (
          <div className="mt-4 text-center text-sm text-gray-500">
            Found {documents.length} document{documents.length !== 1 ? 's' : ''}
          </div>
        )}
      </div>
    </Layout>
  );
}
