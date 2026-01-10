import React from 'react';
import { ArrowUpRight, ArrowDownRight, Users, Clock, AlertTriangle, DollarSign } from 'lucide-react';
import { METRICS, CASES } from '../data/mockData';
import FileUpload from '../components/FileUpload';
import styles from './Dashboard.module.css';

const StatCard = ({ title, value, trend, icon: Icon, color, isNegative }) => (
    <div className={styles.statCard}>
        <div className={styles.statHeader}>
            <span className={styles.statTitle}>{title}</span>
            <div className={`${styles.iconBox} ${styles[color]}`}>
                <Icon size={20} />
            </div>
        </div>
        <div className={styles.statValue}>{value}</div>
        <div className={styles.statTrend}>
            {isNegative ? <ArrowDownRight size={16} className={styles.negative} /> : <ArrowUpRight size={16} className={styles.positive} />}
            <span className={isNegative ? styles.negative : styles.positive}>{trend}</span>
            <span className={styles.trendLabel}>vs last month</span>
        </div>
    </div>
);

const Dashboard = () => {
    const [metrics, setMetrics] = React.useState(METRICS);
    const [cases, setCases] = React.useState([]); // Start empty
    const [loading, setLoading] = React.useState(false);
    const [rpaStatus, setRpaStatus] = React.useState('idle'); // idle, running, done

    const fetchData = async () => {
        try {
            const metricsRes = await fetch('http://localhost:3000/api/metrics');
            const casesRes = await fetch('http://localhost:3000/api/cases');
            const metricsData = await metricsRes.json();
            const casesData = await casesRes.json();

            setMetrics(metricsData);
            setCases(casesData);
        } catch (error) {
            console.error("Failed to fetch backend data", error);
        }
    };

    React.useEffect(() => {
        fetchData();
    }, []);

    const handleRunRPA = async () => {
        setRpaStatus('running');
        try {
            await fetch('http://localhost:3000/api/trigger-rpa-ingestion', { method: 'POST' });

            // Simulate "Processing" visual delay
            setTimeout(() => {
                setRpaStatus('done');
                fetchData();
            }, 1500);

        } catch (e) {
            setRpaStatus('idle');
        }
    };

    // Filter for display
    const displayCases = cases.length > 0 ? cases.filter(c => c.priority === 'High' || c.priority === 'Medium') : [];

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <div>
                    <h1 className={styles.title}>Recovery Command Center</h1>
                    <p className={styles.subtitle}>Real-time overview of debt collection performance</p>
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                    <button
                        className={styles.rpaButton}
                        onClick={handleRunRPA}
                        disabled={rpaStatus === 'running'}
                    >
                        {rpaStatus === 'running' ? '🤖 Processing...' : cases.length > 0 ? '🔄 Re-run RPA Ingestion' : '🚀 Run RPA Ingestion'}
                    </button>
                    <FileUpload onUploadComplete={fetchData} />
                    <button className={styles.actionButton}>Export Report</button>
                </div>
            </header>

            <div className={styles.grid}>
                <StatCard
                    title="Total Overdue"
                    value={`$${(metrics.totalOverdue / 1000).toFixed(1)}k`}
                    trend="Live"
                    isNegative={true}
                    icon={DollarSign}
                    color="purple"
                />
                <StatCard
                    title="Recovery Rate"
                    value={`${metrics.recoveryRate}%`}
                    trend="2.4%"
                    isNegative={false}
                    icon={Users}
                    color="blue"
                />
                <StatCard
                    title="Avg. Days to Recover"
                    value={`${metrics.avgDaysToRecover}d`}
                    trend="Target: 40d"
                    isNegative={false}
                    icon={Clock}
                    color="green"
                />
                <StatCard
                    title="SLA Breaches"
                    value={metrics.slaBreaches}
                    trend="2"
                    isNegative={true}
                    icon={AlertTriangle}
                    color="orange"
                />
            </div>

            <div className={styles.mainContent}>
                <div className={styles.section}>
                    <h2 className={styles.sectionTitle}>
                        {cases.length > 0 ? '⚡ AI Prioritized Worklist' : 'Waiting for Data Ingestion...'}
                    </h2>
                    {cases.length === 0 ? (
                        <div className={styles.emptyState}>
                            <p>No active cases. Please run the RPA Bot to ingest billing data from the legacy system.</p>
                        </div>
                    ) : (
                        <div className={styles.tableCard}>
                            <table className={styles.table}>
                                <thead>
                                    <tr>
                                        <th>Invoice ID</th>
                                        <th>Customer</th>
                                        <th>Amount</th>
                                        <th>Risk Score</th>
                                        <th>Priority</th>
                                        <th>Why?</th>
                                        <th>Assigned DCA</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {displayCases.map((c, i) => (
                                        <tr key={i}>
                                            <td className={styles.idCell}>{c.invoiceId}</td>
                                            <td>{c.customer}</td>
                                            <td className={styles.amount}>${c.amount.toLocaleString()}</td>
                                            <td>{c.riskScore}/100</td>
                                            <td>
                                                <span className={c.priority === 'High' ? styles.badgeDanger : styles.badgeWarning}>
                                                    {c.priority}
                                                </span>
                                            </td>
                                            <td style={{ fontSize: '12px', color: '#94a3b8' }}>
                                                {c.priority === 'High' ? 'High Amount + Risk' : 'Standard Aging'}
                                            </td>
                                            <td>{c.assignedTo}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                <div className={styles.sidePanel}>
                    <h2 className={styles.sectionTitle}>Live Activity</h2>
                    <div className={styles.activityFeed}>
                        {rpaStatus === 'done' && (
                            <div className={styles.feedItem}>
                                <div className={styles.feedDot} />
                                <div>
                                    <p className={styles.feedText}><strong>RPA Bot</strong> processed 10 new invoices.</p>
                                    <p className={styles.feedTime}>Just now</p>
                                </div>
                            </div>
                        )}
                        <div className={styles.feedItem}>
                            <div className={styles.feedDot} />
                            <div>
                                <p className={styles.feedText}>Ai Model <strong>v2.1</strong> loaded.</p>
                                <p className={styles.feedTime}>Server Start</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
export default Dashboard;
