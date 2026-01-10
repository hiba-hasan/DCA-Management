import React, { useState, useEffect } from 'react';
import { AlertTriangle, Clock, User, ArrowRight } from 'lucide-react';
import styles from './Escalations.module.css';

const Escalations = () => {
    const [escalations, setEscalations] = useState([]);
    const [selectedEscalation, setSelectedEscalation] = useState(null);

    useEffect(() => {
        fetchEscalations();
    }, []);

    const fetchEscalations = async () => {
        try {
            // Fetch SLA breaches which trigger escalations
            const slaRes = await fetch('http://localhost:3000/api/sla/status');
            if (!slaRes.ok) {
                console.error('Failed to fetch SLA status');
                setEscalations([]);
                return;
            }

            const slaData = await slaRes.json();

            // Check if there are any breaches
            if (!slaData.breaches || !Array.isArray(slaData.breaches) || slaData.breaches.length === 0) {
                setEscalations([]);
                return;
            }

            // Get case details for each breach
            const escalationPromises = slaData.breaches.map(async (breach) => {
                try {
                    const caseRes = await fetch(`http://localhost:3000/api/cases/${breach.caseId}`);
                    if (!caseRes.ok) {
                        return null;
                    }
                    const caseData = await caseRes.json();

                    // Determine escalation level based on breach duration
                    const breachDuration = Math.floor((new Date() - new Date(breach.deadline)) / (1000 * 60 * 60));
                    let level = 1;
                    let assignedTo = 'DCA Manager';

                    if (breachDuration > 48) {
                        level = 3;
                        assignedTo = 'FedEx Legal Team';
                    } else if (breachDuration > 24) {
                        level = 2;
                        assignedTo = 'FedEx Regional Manager';
                    }

                    return {
                        id: breach.id,
                        caseId: breach.caseId,
                        customer: caseData.customer || 'Unknown',
                        amount: caseData.amount || 0,
                        daysOverdue: caseData.daysOverdue || 0,
                        assignedDCA: caseData.assignedToName || 'Unassigned',
                        breachType: breach.slaType,
                        breachDuration,
                        level,
                        assignedTo,
                        status: 'PENDING',
                        createdAt: breach.deadline
                    };
                } catch (error) {
                    console.error(`Failed to fetch case ${breach.caseId}`, error);
                    return null;
                }
            });

            const escalationData = await Promise.all(escalationPromises);
            // Filter out null values
            setEscalations(escalationData.filter(e => e !== null));
        } catch (error) {
            console.error('Failed to fetch escalations', error);
            setEscalations([]);
        }
    };

    const handleEscalate = async (escalation, action) => {
        // In production, this would trigger workflow actions
        console.log(`Escalating ${escalation.caseId} - Action: ${action}`);

        if (action === 'REALLOCATE') {
            // Trigger reallocation to another DCA
            alert(`Case ${escalation.caseId} will be reallocated to another DCA`);
        } else if (action === 'LEGAL') {
            // Escalate to legal team
            alert(`Case ${escalation.caseId} escalated to Legal Team`);
        } else if (action === 'WARNING') {
            // Send warning to DCA
            alert(`Warning sent to ${escalation.assignedDCA} for case ${escalation.caseId}`);
        }

        setSelectedEscalation(null);
        fetchEscalations();
    };

    const getLevelColor = (level) => {
        switch (level) {
            case 1: return 'warning';
            case 2: return 'danger';
            case 3: return 'critical';
            default: return 'warning';
        }
    };

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <div>
                    <h1 className={styles.title}>Escalation Management</h1>
                    <p className={styles.subtitle}>SLA breaches and escalation workflow</p>
                </div>
            </header>

            <div className={styles.stats}>
                <div className={styles.stat}>
                    <AlertTriangle className={styles.icon} />
                    <div>
                        <span className={styles.statLabel}>Total Escalations</span>
                        <span className={styles.statValue}>{escalations.length}</span>
                    </div>
                </div>
                <div className={styles.stat}>
                    <Clock className={styles.icon} />
                    <div>
                        <span className={styles.statLabel}>Level 1 (DCA Manager)</span>
                        <span className={styles.statValue}>{escalations.filter(e => e.level === 1).length}</span>
                    </div>
                </div>
                <div className={styles.stat}>
                    <User className={styles.icon} />
                    <div>
                        <span className={styles.statLabel}>Level 2 (Regional)</span>
                        <span className={styles.statValue}>{escalations.filter(e => e.level === 2).length}</span>
                    </div>
                </div>
                <div className={styles.stat}>
                    <AlertTriangle className={styles.icon} />
                    <div>
                        <span className={styles.statLabel}>Level 3 (Legal)</span>
                        <span className={styles.statValue}>{escalations.filter(e => e.level === 3).length}</span>
                    </div>
                </div>
            </div>

            <div className={styles.tableCard}>
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th>Case ID</th>
                            <th>Customer</th>
                            <th>Amount</th>
                            <th>Assigned DCA</th>
                            <th>Breach Type</th>
                            <th>Breach Duration</th>
                            <th>Level</th>
                            <th>Assigned To</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {escalations.length === 0 ? (
                            <tr>
                                <td colSpan="9" className={styles.empty}>
                                    No active escalations. All SLAs are being met.
                                </td>
                            </tr>
                        ) : (
                            escalations.map((esc) => (
                                <tr key={esc.id}>
                                    <td className={styles.caseId}>{esc.caseId}</td>
                                    <td>{esc.customer}</td>
                                    <td className={styles.amount}>${esc.amount.toLocaleString()}</td>
                                    <td>{esc.assignedDCA}</td>
                                    <td>{esc.breachType}</td>
                                    <td>{esc.breachDuration}h overdue</td>
                                    <td>
                                        <span className={`${styles.levelBadge} ${styles[getLevelColor(esc.level)]}`}>
                                            Level {esc.level}
                                        </span>
                                    </td>
                                    <td>{esc.assignedTo}</td>
                                    <td>
                                        <button
                                            className={styles.actionBtn}
                                            onClick={() => setSelectedEscalation(esc)}
                                        >
                                            Manage
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {selectedEscalation && (
                <div className={styles.modal} onClick={() => setSelectedEscalation(null)}>
                    <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
                        <h2 className={styles.modalTitle}>
                            Escalation Actions - {selectedEscalation.caseId}
                        </h2>

                        <div className={styles.escalationInfo}>
                            <p><strong>Customer:</strong> {selectedEscalation.customer}</p>
                            <p><strong>Amount:</strong> ${selectedEscalation.amount.toLocaleString()}</p>
                            <p><strong>Current DCA:</strong> {selectedEscalation.assignedDCA}</p>
                            <p><strong>Breach Duration:</strong> {selectedEscalation.breachDuration} hours</p>
                        </div>

                        <div className={styles.actionGrid}>
                            {selectedEscalation.level === 1 && (
                                <>
                                    <button
                                        className={`${styles.modalBtn} ${styles.warning}`}
                                        onClick={() => handleEscalate(selectedEscalation, 'WARNING')}
                                    >
                                        <AlertTriangle size={16} />
                                        Send Warning to DCA
                                    </button>
                                    <button
                                        className={`${styles.modalBtn} ${styles.info}`}
                                        onClick={() => handleEscalate(selectedEscalation, 'ESCALATE_L2')}
                                    >
                                        <ArrowRight size={16} />
                                        Escalate to Level 2
                                    </button>
                                </>
                            )}

                            {selectedEscalation.level === 2 && (
                                <>
                                    <button
                                        className={`${styles.modalBtn} ${styles.primary}`}
                                        onClick={() => handleEscalate(selectedEscalation, 'REALLOCATE')}
                                    >
                                        <User size={16} />
                                        Reallocate to Another DCA
                                    </button>
                                    <button
                                        className={`${styles.modalBtn} ${styles.danger}`}
                                        onClick={() => handleEscalate(selectedEscalation, 'ESCALATE_L3')}
                                    >
                                        <ArrowRight size={16} />
                                        Escalate to Legal
                                    </button>
                                </>
                            )}

                            {selectedEscalation.level === 3 && (
                                <button
                                    className={`${styles.modalBtn} ${styles.danger}`}
                                    onClick={() => handleEscalate(selectedEscalation, 'LEGAL')}
                                >
                                    <AlertTriangle size={16} />
                                    Assign to Legal Team
                                </button>
                            )}

                            <button
                                className={`${styles.modalBtn} ${styles.secondary}`}
                                onClick={() => setSelectedEscalation(null)}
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

export default Escalations;
