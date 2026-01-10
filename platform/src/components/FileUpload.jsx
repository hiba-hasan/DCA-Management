import React, { useState } from 'react';
import { Upload, FileText, CheckCircle, AlertCircle, X } from 'lucide-react';
import styles from './FileUpload.module.css';

const FileUpload = ({ onUploadComplete }) => {
    const [file, setFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [result, setResult] = useState(null);
    const [showModal, setShowModal] = useState(false);

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile && (selectedFile.name.endsWith('.csv') || selectedFile.name.endsWith('.xlsx'))) {
            setFile(selectedFile);
            setResult(null);
        } else {
            alert('Please select a CSV or Excel file');
        }
    };

    const handleUpload = async () => {
        if (!file) return;

        setUploading(true);
        setResult(null);

        try {
            const formData = new FormData();
            formData.append('file', file);

            const response = await fetch('http://localhost:3000/api/upload-billing-data', {
                method: 'POST',
                body: formData
            });

            const data = await response.json();

            if (response.ok) {
                setResult({
                    success: true,
                    message: `Successfully processed ${data.processedCount} invoices`,
                    cases: data.cases
                });
                if (onUploadComplete) {
                    onUploadComplete(data);
                }
            } else {
                setResult({
                    success: false,
                    message: data.error || 'Upload failed'
                });
            }
        } catch (error) {
            setResult({
                success: false,
                message: 'Failed to upload file: ' + error.message
            });
        } finally {
            setUploading(false);
        }
    };

    return (
        <>
            <button className={styles.triggerBtn} onClick={() => setShowModal(true)}>
                <Upload size={16} />
                Upload Billing Data
            </button>

            {showModal && (
                <div className={styles.modal} onClick={() => setShowModal(false)}>
                    <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
                        <div className={styles.modalHeader}>
                            <h2>Upload Billing Data</h2>
                            <button className={styles.closeBtn} onClick={() => setShowModal(false)}>
                                <X size={20} />
                            </button>
                        </div>

                        <div className={styles.uploadArea}>
                            <FileText size={48} className={styles.fileIcon} />
                            <p className={styles.uploadText}>
                                Upload CSV or Excel file containing overdue invoices
                            </p>

                            <input
                                type="file"
                                accept=".csv,.xlsx,.xls"
                                onChange={handleFileChange}
                                className={styles.fileInput}
                                id="file-upload"
                            />
                            <label htmlFor="file-upload" className={styles.fileLabel}>
                                Choose File
                            </label>

                            {file && (
                                <div className={styles.selectedFile}>
                                    <FileText size={16} />
                                    <span>{file.name}</span>
                                </div>
                            )}
                        </div>

                        {result && (
                            <div className={`${styles.result} ${result.success ? styles.success : styles.error}`}>
                                {result.success ? (
                                    <CheckCircle size={20} />
                                ) : (
                                    <AlertCircle size={20} />
                                )}
                                <span>{result.message}</span>
                            </div>
                        )}

                        <div className={styles.actions}>
                            <button
                                className={styles.uploadBtn}
                                onClick={handleUpload}
                                disabled={!file || uploading}
                            >
                                {uploading ? 'Processing...' : 'Upload & Process'}
                            </button>
                            <button
                                className={styles.cancelBtn}
                                onClick={() => setShowModal(false)}
                            >
                                Cancel
                            </button>
                        </div>

                        <div className={styles.info}>
                            <p><strong>Expected Format:</strong></p>
                            <p>CSV with columns: InvoiceID, CustomerName, Amount, DueDate, HistoryScore, Region, CustomerSegment</p>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default FileUpload;
