import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Package, TrendingUp, Clock, AlertCircle } from 'lucide-react';
import styles from './DCAPortal.module.css';

const DCAPortal = () => {
    const { dcaId } = useParams();
    const [worklist, setWorklist] = useState({ cases: [], totalCases: 0, highPriority: 0 });
    const [selectedCase, setSelectedCase] = useState(null);
    const [updateNotes, setUpdateNotes] = useState('');

    useEffect(() => {
        if (dcaId) {
            fetchWorklist();
        }
    }, [dcaId]);

    const fetchWorklist = async () => {
        try {
            const res = await fetch(`http://localhost:3000/api/dca/${dcaId}/worklist`);
            const data = await res.json();
            setWorklist(data);
        } catch (error) {
            console.error('Failed to fetch worklist', error);
        }
    };

    const updateCase = async (caseId, status) => {
        try {
            await fetch(`http://localhost:3000/api/cases/${caseId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    status,
                    notes: updateNotes,
                    updatedBy: `DCA_${dcaId}`,
                    contactAttempt: true
                })
            });

            setUpdateNotes('');
            setSelectedCase(null);
            fetchWorklist();
        } catch (error) {
            console.error('Failed to update case', error);
        }
    };

    const activeCases = worklist.cases || [];

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <div>
                    <h1 className={styles.title}>DCA Worklist Portal</h1>
                    <p className={styles.subtitle}>Agent ID: {dcaId}</p>
                </div>
            </header>

            <div className={styles.statsGrid}>
                <div className={styles.statCard}>
                    <Package className={styles.icon} />
                    <div>
                        <span className={styles.statLabel}>Active Cases</span>
                        <span className={styles.statValue}>{worklist.totalCases}</span>
                    </div>
                </div>
                <div className={styles.statCard}>
                    <AlertCircle className={styles.icon} />
                    <div>
                        <span className={styles.statLabel}>High Priority</span>
                        <span className={styles.statValue}>{worklist.highPriority}</span>
                    </div>
                </div>
                <div className={styles.statCard}>
                    <Clock className={styles.icon} />
                    <div>
                        <span className={styles.statLabel}>Avg Response Time</span>
                        <span className={styles.statValue}>18h</span>
                    </div>
                </div>
                <div className={styles.statCard}>
                    <TrendingUp className={styles.icon} />
                    <div>
                        <span className={styles.statLabel}>Recovery Rate</span>
                        <span className={styles.statValue}>72%</span>
                    </div>
                </div>
            </div>

            <div className={styles.worklistSection}>
                <h2 className={styles.sectionTitle}>My Cases</h2>

                {activeCases.length === 0 ? (
                    <div className={styles.empty}>
                        <p>No active cases assigned. Check back later.</p>
                    </div>
                ) : (
                    <div className={styles.caseGrid}>
                        {activeCases.map((c) => (
                            <div key={c.caseId} className={styles.caseCard}>
                                <div className={styles.caseHeader}>
                                    <span className={styles.caseId}>{c.caseId}</span>
                                    <span className={`${styles.priority} ${styles[c.priority.toLowerCase()]}`}>
                                        {c.priority}
                                    </span>
                                </div>

                                <div className={styles.caseBody}>
                                    <h3 className={styles.customer}>{c.customer}</h3>
                                    <div className={styles.caseInfo}>
                                        <div className={styles.infoRow}>
                                            <span className={styles.label}>Amount:</span>
                                            <span className={styles.value}>${c.amount.toLocaleString()}</span>
                                        </div>
                                        <div className={styles.infoRow}>
                                            <span className={styles.label}>Days Overdue:</span>
                                            <span className={styles.value}>{c.daysOverdue} days</span>
                                        </div>
                                        <div className={styles.infoRow}>
                                            <span className={styles.label}>Risk Score:</span>
                                            <span className={styles.value}>{c.riskScore}/100</span>
                                        </div>
                                        <div className={styles.infoRow}>
                                            <span className={styles.label}>Recovery Prob:</span>
                                            <span className={styles.value}>{c.recoveryProbability}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className={styles.caseActions}>
                                    <button
                                        className={styles.actionBtn}
                                        onClick={() => setSelectedCase(c)}
                                    >
                                        Update Status
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {selectedCase && (
                <div className={styles.modal} onClick={() => setSelectedCase(null)}>
                    <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
                        <h2 className={styles.modalTitle}>Update Case: {selectedCase.caseId}</h2>

                        <textarea
                            className={styles.textarea}
                            placeholder="Add notes about contact attempts, customer response..."
                            value={updateNotes}
                            onChange={(e) => setUpdateNotes(e.target.value)}
                            rows={4}
                        />

                        <div className={styles.modalActions}>
                            <button
                                className={styles.modalBtn}
                                onClick={() => updateCase(selectedCase.caseId, 'IN_PROGRESS')}
                            >
                                Mark In Progress
                            </button>
                            <button
                                className={`${styles.modalBtn} ${styles.success}`}
                                onClick={() => updateCase(selectedCase.caseId, 'CLOSED')}
                            >
                                Mark Resolved
                            </button>
                            <button
                                className={`${styles.modalBtn} ${styles.secondary}`}
                                onClick={() => setSelectedCase(null)}
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DCAPortal;
