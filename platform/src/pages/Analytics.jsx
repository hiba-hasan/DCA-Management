import React, { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, Users, Activity } from 'lucide-react';
import styles from './Analytics.module.css';

const Analytics = () => {
    const [dcaStats, setDcaStats] = useState([]);
    const [slaData, setSlaData] = useState(null);

    useEffect(() => {
        fetchAnalytics();
    }, []);

    const fetchAnalytics = async () => {
        try {
            const dcaRes = await fetch('http://localhost:3000/api/dcas');
            const slaRes = await fetch('http://localhost:3000/api/sla/status');

            const dcaData = await dcaRes.json();
            const slaDataRes = await slaRes.json();

            setDcaStats(dcaData);
            setSlaData(slaDataRes);
        } catch (error) {
            console.error('Failed to fetch analytics', error);
        }
    };

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <div>
                    <h1 className={styles.title}>Advanced Analytics</h1>
                    <p className={styles.subtitle}>Performance insights and governance metrics</p>
                </div>
            </header>

            {slaData && (
                <div className={styles.slaSection}>
                    <h2 className={styles.sectionTitle}>SLA Compliance Overview</h2>
                    <div className={styles.slaGrid}>
                        <div className={styles.slaCard}>
                            <Activity className={styles.icon} />
                            <div>
                                <span className={styles.slaLabel}>Active SLAs</span>
                                <span className={styles.slaValue}>{slaData.active}</span>
                            </div>
                        </div>
                        <div className={styles.slaCard}>
                            <TrendingUp className={styles.icon} />
                            <div>
                                <span className={styles.slaLabel}>Completed</span>
                                <span className={styles.slaValue}>{slaData.completed}</span>
                            </div>
                        </div>
                        <div className={`${styles.slaCard} ${styles.warning}`}>
                            <BarChart3 className={styles.icon} />
                            <div>
                                <span className={styles.slaLabel}>Breached</span>
                                <span className={styles.slaValue}>{slaData.breached}</span>
                            </div>
                        </div>
                        <div className={styles.slaCard}>
                            <Users className={styles.icon} />
                            <div>
                                <span className={styles.slaLabel}>Compliance Rate</span>
                                <span className={styles.slaValue}>
                                    {slaData.total > 0
                                        ? ((slaData.completed / slaData.total) * 100).toFixed(1)
                                        : 0}%
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <div className={styles.dcaSection}>
                <h2 className={styles.sectionTitle}>DCA Performance Scorecard</h2>
                <div className={styles.tableCard}>
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th>DCA Name</th>
                                <th>Region</th>
                                <th>Specialization</th>
                                <th>Performance Score</th>
                                <th>Active Cases</th>
                                <th>Total Assigned</th>
                                <th>Total Recovered</th>
                                <th>Recovery Rate</th>
                                <th>Capacity</th>
                            </tr>
                        </thead>
                        <tbody>
                            {dcaStats.map((dca) => {
                                const utilization = (dca.currentLoad / dca.capacity) * 100;
                                return (
                                    <tr key={dca.id}>
                                        <td className={styles.dcaName}>{dca.name}</td>
                                        <td>{dca.region}</td>
                                        <td className={styles.spec}>{dca.specialization.join(', ')}</td>
                                        <td>
                                            <div className={styles.scoreBar}>
                                                <div
                                                    className={styles.scoreFill}
                                                    style={{ width: `${dca.performance * 100}%` }}
                                                />
                                                <span className={styles.scoreText}>{(dca.performance * 100).toFixed(0)}%</span>
                                            </div>
                                        </td>
                                        <td>{dca.activeCases}</td>
                                        <td>{dca.totalAssigned}</td>
                                        <td className={styles.amount}>${dca.totalRecovered.toLocaleString()}</td>
                                        <td>
                                            <span className={`${styles.badge} ${parseFloat(dca.recoveryRate) > 70 ? styles.success : styles.warning}`}>
                                                {dca.recoveryRate}%
                                            </span>
                                        </td>
                                        <td>
                                            <div className={styles.capacityBar}>
                                                <div
                                                    className={`${styles.capacityFill} ${utilization > 80 ? styles.high : ''}`}
                                                    style={{ width: `${utilization}%` }}
                                                />
                                                <span className={styles.capacityText}>{utilization.toFixed(0)}%</span>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className={styles.insightsSection}>
                <h2 className={styles.sectionTitle}>AI-Driven Insights</h2>
                <div className={styles.insightGrid}>
                    <div className={styles.insightCard}>
                        <h3 className={styles.insightTitle}>🎯 Top Performer</h3>
                        <p className={styles.insightText}>
                            <strong>Swift Retrieve</strong> maintains 95% performance with excellent capacity management.
                        </p>
                    </div>
                    <div className={styles.insightCard}>
                        <h3 className={styles.insightTitle}>⚠️ Capacity Alert</h3>
                        <p className={styles.insightText}>
                            <strong>Global Debt Solns</strong> is at 87.5% capacity. Consider load balancing.
                        </p>
                    </div>
                    <div className={styles.insightCard}>
                        <h3 className={styles.insightTitle}>📈 Improvement Opportunity</h3>
                        <p className={styles.insightText}>
                            Recovery rates could improve by 8% with better high-value case routing.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Analytics;
