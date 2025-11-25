import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { toast } from 'react-toastify';
import { uploadDocument, type Document } from '../api';
import { useAuthStore } from '../store/authStore';

interface DocumentUploadProps {
    onUploadSuccess?: (document: Document) => void;
}

export const DocumentUpload: React.FC<DocumentUploadProps> = ({ onUploadSuccess }) => {
    const { user } = useAuthStore();
    const [uploading, setUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [showPasswordModal, setShowPasswordModal] = useState(false);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [password, setPassword] = useState('');

    const onDrop = useCallback((acceptedFiles: File[]) => {
        if (acceptedFiles.length > 0) {
            const file = acceptedFiles[0];
            setSelectedFile(file);
            setShowPasswordModal(true);
        }
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'application/pdf': ['.pdf'],
            'application/vnd.ms-excel': ['.xls'],
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
        },
        maxSize: 50 * 1024 * 1024, // 50MB
        multiple: false,
    });

    const handleUpload = async () => {
        if (!selectedFile || !user) return;

        setUploading(true);
        setUploadProgress(0);

        try {
            const document = await uploadDocument(selectedFile, user.id, password || undefined);

            toast.success('Document uploaded successfully!');
            setShowPasswordModal(false);
            setSelectedFile(null);
            setPassword('');

            if (onUploadSuccess) {
                onUploadSuccess(document);
            }
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to upload document');
        } finally {
            setUploading(false);
            setUploadProgress(0);
        }
    };

    const handleCancel = () => {
        setShowPasswordModal(false);
        setSelectedFile(null);
        setPassword('');
    };

    return (
        <div className="w-full">
            <div
                {...getRootProps()}
                className={`border-3 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all duration-300 ${isDragActive
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-300 bg-gradient-to-br from-gray-50 to-gray-100 hover:border-blue-400 hover:bg-blue-50'
                    }`}
            >
                <input {...getInputProps()} />
                <div className="flex flex-col items-center gap-3">
                    <svg
                        className="w-16 h-16 text-blue-500"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                        />
                    </svg>
                    {isDragActive ? (
                        <p className="text-lg font-medium text-gray-700">Drop the file here...</p>
                    ) : (
                        <>
                            <p className="text-xl font-semibold text-gray-800">Drag & drop a document here</p>
                            <p className="text-gray-600">or click to select a file</p>
                            <p className="text-sm text-gray-500 mt-2">Supported: PDF, XLS, XLSX (max 50MB)</p>
                        </>
                    )}
                </div>
            </div>

            {showPasswordModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl">
                        <h3 className="text-2xl font-bold text-gray-900 mb-4">Upload Document</h3>

                        <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                            <p className="text-sm text-gray-600 mb-1">
                                <strong>File:</strong> {selectedFile?.name}
                            </p>
                            <p className="text-sm text-gray-600">
                                <strong>Size:</strong> {((selectedFile?.size || 0) / 1024 / 1024).toFixed(2)} MB
                            </p>
                        </div>

                        <div className="mb-6">
                            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                                Password (optional)
                                <span className="block text-xs text-gray-500 font-normal mt-1">
                                    Leave empty if file is not protected
                                </span>
                            </label>
                            <input
                                type="password"
                                id="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Enter password if file is protected"
                                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
                            />
                        </div>

                        {uploading && (
                            <div className="mb-6">
                                <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-gradient-to-r from-blue-500 to-blue-600 transition-all duration-300"
                                        style={{ width: `${uploadProgress}%` }}
                                    />
                                </div>
                                <p className="text-center text-sm text-gray-600 mt-2 font-medium">
                                    {uploadProgress}%
                                </p>
                            </div>
                        )}

                        <div className="flex gap-3">
                            <button
                                onClick={handleCancel}
                                disabled={uploading}
                                className="flex-1 px-6 py-3 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleUpload}
                                disabled={uploading}
                                className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg font-medium hover:from-blue-600 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl"
                            >
                                {uploading ? 'Uploading...' : 'Upload'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
