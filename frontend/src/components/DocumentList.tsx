import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { getUserDocuments, deleteDocument, type Document } from '../api';
import { useAuthStore } from '../store/authStore';

interface DocumentListProps {
    refreshTrigger?: number;
}

export const DocumentList: React.FC<DocumentListProps> = ({ refreshTrigger }) => {
    const { user } = useAuthStore();
    const [documents, setDocuments] = useState<Document[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchDocuments = async () => {
        if (!user) return;

        setLoading(true);
        try {
            const docs = await getUserDocuments(user.id);
            setDocuments(docs);
        } catch (error) {
            toast.error('Failed to load documents');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDocuments();
    }, [user, refreshTrigger]);

    const handleDelete = async (documentId: string) => {
        if (!window.confirm('Are you sure you want to delete this document?')) {
            return;
        }

        try {
            await deleteDocument(documentId);
            toast.success('Document deleted successfully');
            fetchDocuments();
        } catch (error) {
            toast.error('Failed to delete document');
        }
    };

    const getFileIcon = (fileType: string) => {
        if (fileType === 'PDF') return '📄';
        if (fileType === 'EXCEL') return '📊';
        return '📁';
    };

    const formatFileSize = (bytes: number) => {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
        return (bytes / 1024 / 1024).toFixed(2) + ' MB';
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-12">
                <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                <p className="mt-4 text-gray-600">Loading documents...</p>
            </div>
        );
    }

    if (documents.length === 0) {
        return (
            <div className="text-center py-12">
                <div className="text-6xl mb-4">📂</div>
                <h3 className="text-xl font-semibold text-gray-800 mb-2">No documents yet</h3>
                <p className="text-gray-600">Upload your first document to get started</p>
            </div>
        );
    }

    return (
        <div className="w-full">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Your Documents</h2>
                <button
                    onClick={fetchDocuments}
                    className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium transition-all"
                >
                    🔄 Refresh
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {documents.map((doc) => (
                    <div
                        key={doc.id}
                        className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
                    >
                        <div className="flex gap-3 mb-4">
                            <span className="text-4xl">{getFileIcon(doc.fileType)}</span>
                            <div className="flex-1 min-w-0">
                                <h4 className="font-semibold text-gray-900 truncate">{doc.filename}</h4>
                                <p className="text-sm text-gray-500">
                                    {formatFileSize(doc.fileSize)} • {formatDate(doc.uploadDate)}
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-2 mb-4">
                            {doc.isPasswordProtected && (
                                <span className="px-3 py-1 bg-yellow-100 text-yellow-800 text-xs font-medium rounded-full">
                                    🔒 Protected
                                </span>
                            )}
                            {doc.processed ? (
                                <span className="px-3 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">
                                    ✓ Processed
                                </span>
                            ) : (
                                <span className="px-3 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-full">
                                    ⏳ Processing...
                                </span>
                            )}
                        </div>

                        {doc.previewText && (
                            <div className="bg-gray-50 rounded-lg p-3 mb-4">
                                <p className="text-sm text-gray-700 line-clamp-3">{doc.previewText}</p>
                            </div>
                        )}

                        {doc.totalChunks && (
                            <p className="text-sm text-gray-600 mb-4">{doc.totalChunks} chunks indexed</p>
                        )}

                        <button
                            onClick={() => handleDelete(doc.id)}
                            className="w-full px-4 py-2 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg font-medium transition-all"
                        >
                            🗑️ Delete
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};
