import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, TrendingUp, Users } from 'lucide-react';
import styles from './DCANetwork.module.css';

const DCANetwork = () => {
    const navigate = useNavigate();
    const [dcas, setDcas] = useState([]);

    useEffect(() => {
        fetchDCAs();
    }, []);

    const fetchDCAs = async () => {
        try {
            const res = await fetch('http://localhost:3000/api/dcas');
            const data = await res.json();
            setDcas(data);
        } catch (error) {
            console.error('Failed to fetch DCAs', error);
        }
    };

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <div>
                    <h1 className={styles.title}>DCA Network</h1>
                    <p className={styles.subtitle}>Manage and monitor debt collection agency partners</p>
                </div>
            </header>

            <div className={styles.grid}>
                {dcas.map((dca) => {
                    const capacity = dca.capacity || 1; // Prevent division by zero
                    const currentLoad = dca.currentLoad || 0;
                    const utilization = (currentLoad / capacity) * 100;

                    return (
                        <div key={dca.id} className={styles.dcaCard}>
                            <div className={styles.cardHeader}>
                                <Building2 className={styles.icon} />
                                <span className={styles.region}>{dca.region}</span>
                            </div>

                            <h2 className={styles.dcaName}>{dca.name}</h2>
                            <p className={styles.specialization}>{dca.specialization?.join(' • ') || 'General'}</p>

                            <div className={styles.metrics}>
                                <div className={styles.metric}>
                                    <span className={styles.metricLabel}>Performance</span>
                                    <div className={styles.performanceBar}>
                                        <div
                                            className={styles.performanceFill}
                                            style={{ width: `${(dca.performance || 0) * 100}%` }}
                                        />
                                        <span className={styles.performanceText}>{((dca.performance || 0) * 100).toFixed(0)}%</span>
                                    </div>
                                </div>

                                <div className={styles.metric}>
                                    <span className={styles.metricLabel}>Capacity</span>
                                    <div className={styles.capacityBar}>
                                        <div
                                            className={`${styles.capacityFill} ${utilization > 80 ? styles.high : ''}`}
                                            style={{ width: `${utilization}%` }}
                                        />
                                        <span className={styles.capacityText}>{utilization.toFixed(0)}%</span>
                                    </div>
                                </div>

                                <div className={styles.statsRow}>
                                    <div className={styles.stat}>
                                        <Users size={16} />
                                        <span>{dca.activeCases || 0} active</span>
                                    </div>
                                    <div className={styles.stat}>
                                        <TrendingUp size={16} />
                                        <span>{dca.recoveryRate || 0}% recovery</span>
                                    </div>
                                </div>
                            </div>

                            <button
                                className={styles.portalBtn}
                                onClick={() => navigate(`/dca-portal/${dca.id}`)}
                            >
                                Access Portal
                            </button>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default DCANetwork;
