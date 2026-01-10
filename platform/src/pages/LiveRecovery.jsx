import React, { useState, useEffect } from 'react';
import { Play, CheckCircle, Clock, Zap } from 'lucide-react';
import styles from './LiveRecovery.module.css';

const LiveRecovery = () => {
    const [activeStep, setActiveStep] = useState(0);
    const [isRunning, setIsRunning] = useState(false);

    const steps = [
        { id: 1, title: 'RPA Scans Excel', icon: '📊', desc: 'Bot extracts overdue invoices' },
        { id: 2, title: 'Case Creation', icon: '📝', desc: 'Auto-generate case records' },
        { id: 3, title: 'ML Prioritization', icon: '🤖', desc: 'AI calculates risk scores' },
        { id: 4, title: 'Smart Allocation', icon: '🎯', desc: 'Match to best DCA' },
        { id: 5, title: 'SLA Timer Start', icon: '⏱️', desc: 'Monitoring begins' },
        { id: 6, title: 'DCA Notification', icon: '📧', desc: 'Agent receives case' },
        { id: 7, title: 'Contact Customer', icon: '📞', desc: 'Recovery attempt' },
        { id: 8, title: 'Payment Received', icon: '💰', desc: 'Case closed' },
    ];

    const runAnimation = () => {
        setIsRunning(true);
        setActiveStep(0);

        const interval = setInterval(() => {
            setActiveStep((prev) => {
                if (prev >= steps.length - 1) {
                    clearInterval(interval);
                    setIsRunning(false);
                    return prev;
                }
                return prev + 1;
            });
        }, 1000);
    };

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <div>
                    <h1 className={styles.title}>Live Recovery Flow</h1>
                    <p className={styles.subtitle}>Visualize the end-to-end automation pipeline</p>
                </div>
                <button
                    className={styles.playBtn}
                    onClick={runAnimation}
                    disabled={isRunning}
                >
                    <Play size={20} />
                    {isRunning ? 'Running...' : 'Run Animation'}
                </button>
            </header>

            <div className={styles.flowContainer}>
                {steps.map((step, index) => (
                    <div key={step.id} className={styles.stepWrapper}>
                        <div
                            className={`${styles.step} ${index <= activeStep ? styles.active : ''
                                } ${index < activeStep ? styles.completed : ''}`}
                        >
                            <div className={styles.stepIcon}>
                                {index < activeStep ? (
                                    <CheckCircle size={32} className={styles.checkIcon} />
                                ) : index === activeStep ? (
                                    <Zap size={32} className={styles.activeIcon} />
                                ) : (
                                    <span className={styles.emoji}>{step.icon}</span>
                                )}
                            </div>
                            <h3 className={styles.stepTitle}>{step.title}</h3>
                            <p className={styles.stepDesc}>{step.desc}</p>
                            {index === activeStep && isRunning && (
                                <div className={styles.pulse} />
                            )}
                        </div>
                        {index < steps.length - 1 && (
                            <div className={`${styles.connector} ${index < activeStep ? styles.connectorActive : ''}`} />
                        )}
                    </div>
                ))}
            </div>

            <div className={styles.statsPanel}>
                <h2 className={styles.panelTitle}>Real-Time Metrics</h2>
                <div className={styles.metricsGrid}>
                    <div className={styles.metricCard}>
                        <Clock className={styles.metricIcon} />
                        <div>
                            <span className={styles.metricLabel}>Avg Processing Time</span>
                            <span className={styles.metricValue}>2.3 sec</span>
                        </div>
                    </div>
                    <div className={styles.metricCard}>
                        <Zap className={styles.metricIcon} />
                        <div>
                            <span className={styles.metricLabel}>Automation Rate</span>
                            <span className={styles.metricValue}>98%</span>
                        </div>
                    </div>
                    <div className={styles.metricCard}>
                        <CheckCircle className={styles.metricIcon} />
                        <div>
                            <span className={styles.metricLabel}>Success Rate</span>
                            <span className={styles.metricValue}>94%</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LiveRecovery;
