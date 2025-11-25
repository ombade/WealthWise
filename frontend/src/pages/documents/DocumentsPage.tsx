import React, { useState } from 'react';
import { DocumentUpload } from '../../components/DocumentUpload';
import { DocumentList } from '../../components/DocumentList';

export const DocumentsPage: React.FC = () => {
    const [refreshTrigger, setRefreshTrigger] = useState(0);

    const handleUploadSuccess = () => {
        setRefreshTrigger((prev) => prev + 1);
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">Document Management</h1>
                    <p className="text-gray-600">
                        Upload and manage your financial documents with AI-powered analysis
                    </p>
                </div>

                <div className="mb-8">
                    <DocumentUpload onUploadSuccess={handleUploadSuccess} />
                </div>

                <div>
                    <DocumentList refreshTrigger={refreshTrigger} />
                </div>
            </div>
        </div>
    );
};
