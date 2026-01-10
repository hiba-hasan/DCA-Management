import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Clock, User, DollarSign, AlertCircle, CheckCircle, FileText } from 'lucide-react';
import styles from './CaseDetail.module.css';

const CaseDetail = () => {
    const { caseId } = useParams();
    const navigate = useNavigate();
    const [caseData, setCaseData] = useState(null);
    const [auditLog, setAuditLog] = useState([]);
    const [notes, setNotes] = useState('');
    const [updating, setUpdating] = useState(false);

    useEffect(() => {
        fetchCaseDetails();
        fetchAuditLog();
    }, [caseId]);

    const fetchCaseDetails = async () => {
        try {
            const res = await fetch(`http://localhost:3000/api/cases/${caseId}`);
            const data = await res.json();
            setCaseData(data);
        } catch (error) {
            console.error('Failed to fetch case', error);
        }
    };

    const fetchAuditLog = async () => {
        try {
            const res = await fetch(`http://localhost:3000/api/audit?caseId=${caseId}`);
            const data = await res.json();
            setAuditLog(data);
        } catch (error) {
            console.error('Failed to fetch audit log', error);
        }
    };

    const updateCaseStatus = async (newStatus) => {
        setUpdating(true);
        try {
            await fetch(`http://localhost:3000/api/cases/${caseId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    status: newStatus,
                    notes,
                    updatedBy: 'DCA_AGENT',
                    contactAttempt: true
                })
            });

            setNotes('');
            fetchCaseDetails();
            fetchAuditLog();
        } catch (error) {
            console.error('Failed to update case', error);
        }
        setUpdating(false);
    };

    if (!caseData) {
        return <div className={styles.loading}>Loading case details...</div>;
    }

    const statusColors = {
        'NEW': styles.statusNew,
        'ASSIGNED': styles.statusAssigned,
        'IN_PROGRESS': styles.statusProgress,
        'CLOSED': styles.statusClosed
    };

    return (
        <div className={styles.container}>
            <button className={styles.backButton} onClick={() => navigate(-1)}>
                <ArrowLeft size={20} />
                Back to Cases
            </button>

            <div className={styles.header}>
                <div>
                    <h1 className={styles.title}>Case {caseData.caseId}</h1>
                    <p className={styles.subtitle}>{caseData.customer}</p>
                </div>
                <span className={`${styles.statusBadge} ${statusColors[caseData.status]}`}>
                    {caseData.status}
                </span>
            </div>

            <div className={styles.grid}>
                <div className={styles.mainPanel}>
                    <div className={styles.card}>
                        <h2 className={styles.cardTitle}>Case Information</h2>
                        <div className={styles.infoGrid}>
                            <div className={styles.infoItem}>
                                <span className={styles.label}>Invoice ID</span>
                                <span className={styles.value}>{caseData.invoiceId}</span>
                            </div>
                            <div className={styles.infoItem}>
                                <span className={styles.label}>Amount</span>
                                <span className={styles.value}>${caseData.amount.toLocaleString()}</span>
                            </div>
                            <div className={styles.infoItem}>
                                <span className={styles.label}>Days Overdue</span>
                                <span className={styles.value}>{caseData.daysOverdue} days</span>
                            </div>
                            <div className={styles.infoItem}>
                                <span className={styles.label}>Priority</span>
                                <span className={`${styles.priorityBadge} ${styles[caseData.priority.toLowerCase()]}`}>
                                    {caseData.priority}
                                </span>
                            </div>
                            <div className={styles.infoItem}>
                                <span className={styles.label}>Risk Score</span>
                                <span className={styles.value}>{caseData.riskScore}/100</span>
                            </div>
                            <div className={styles.infoItem}>
                                <span className={styles.label}>Region</span>
                                <span className={styles.value}>{caseData.region}</span>
                            </div>
                        </div>
                    </div>

                    <div className={styles.card}>
                        <h2 className={styles.cardTitle}>AI Predictions</h2>
                        <div className={styles.predictionGrid}>
                            <div className={styles.prediction}>
                                <DollarSign className={styles.icon} />
                                <div>
                                    <span className={styles.predLabel}>Recovery Probability</span>
                                    <span className={styles.predValue}>{caseData.recoveryProbability}</span>
                                </div>
                            </div>
                            <div className={styles.prediction}>
                                <Clock className={styles.icon} />
                                <div>
                                    <span className={styles.predLabel}>Expected Days</span>
                                    <span className={styles.predValue}>{caseData.expectedDays} days</span>
                                </div>
                            </div>
                            <div className={styles.prediction}>
                                <CheckCircle className={styles.icon} />
                                <div>
                                    <span className={styles.predLabel}>Expected Recovery</span>
                                    <span className={styles.predValue}>${caseData.expectedAmount?.toLocaleString()}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className={styles.card}>
                        <h2 className={styles.cardTitle}>Update Case</h2>
                        <textarea
                            className={styles.textarea}
                            placeholder="Add notes about contact attempts, customer response, etc..."
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            rows={4}
                        />
                        <div className={styles.actions}>
                            <button
                                className={styles.actionBtn}
                                onClick={() => updateCaseStatus('IN_PROGRESS')}
                                disabled={updating || caseData.status === 'CLOSED'}
                            >
                                Mark In Progress
                            </button>
                            <button
                                className={`${styles.actionBtn} ${styles.success}`}
                                onClick={() => updateCaseStatus('CLOSED')}
                                disabled={updating || caseData.status === 'CLOSED'}
                            >
                                Close Case
                            </button>
                        </div>
                    </div>
                </div>

                <div className={styles.sidebar}>
                    <div className={styles.card}>
                        <h2 className={styles.cardTitle}>Assignment</h2>
                        <div className={styles.assignment}>
                            <User className={styles.icon} />
                            <div>
                                <span className={styles.dcaName}>{caseData.assignedToName}</span>
                                <span className={styles.reason}>{caseData.allocationReason}</span>
                            </div>
                        </div>
                    </div>

                    <div className={styles.card}>
                        <h2 className={styles.cardTitle}>Audit Trail</h2>
                        <div className={styles.timeline}>
                            {auditLog.map((log, idx) => (
                                <div key={idx} className={styles.timelineItem}>
                                    <div className={styles.timelineDot} />
                                    <div>
                                        <span className={styles.eventType}>{log.eventType}</span>
                                        <span className={styles.eventTime}>
                                            {new Date(log.timestamp).toLocaleString()}
                                        </span>
                                        <span className={styles.eventActor}>by {log.actor}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CaseDetail;
