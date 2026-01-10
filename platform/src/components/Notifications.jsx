import React, { useState, useEffect } from 'react';
import { Bell, X, AlertTriangle, Clock, CheckCircle, Info } from 'lucide-react';
import styles from './Notifications.module.css';

const Notifications = () => {
    const [notifications, setNotifications] = useState([]);
    const [isOpen, setIsOpen] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);

    useEffect(() => {
        fetchNotifications();
        // Poll for new notifications every 30 seconds
        const interval = setInterval(fetchNotifications, 30000);
        return () => clearInterval(interval);
    }, []);

    const fetchNotifications = async () => {
        try {
            // Fetch SLA breaches and create notifications
            const slaRes = await fetch('http://localhost:3000/api/sla/status');
            if (!slaRes.ok) {
                console.error('Failed to fetch SLA status');
                return;
            }

            const slaData = await slaRes.json();

            const newNotifications = [];

            // SLA breach notifications
            if (slaData.breaches && Array.isArray(slaData.breaches) && slaData.breaches.length > 0) {
                slaData.breaches.forEach(breach => {
                    newNotifications.push({
                        id: `sla-${breach.id}`,
                        type: 'warning',
                        title: 'SLA Breach Detected',
                        message: `Case ${breach.caseId} has breached ${breach.slaType} deadline`,
                        timestamp: new Date(breach.deadline),
                        read: false
                    });
                });
            }

            // Active SLA reminders (approaching deadline)
            try {
                const casesRes = await fetch('http://localhost:3000/api/cases?status=ASSIGNED');
                if (casesRes.ok) {
                    const cases = await casesRes.json();

                    if (Array.isArray(cases)) {
                        cases.forEach(c => {
                            if (c.priority === 'High') {
                                newNotifications.push({
                                    id: `reminder-${c.caseId}`,
                                    type: 'info',
                                    title: 'High Priority Case Reminder',
                                    message: `Case ${c.caseId} (${c.customer}) requires attention - 24h SLA`,
                                    timestamp: new Date(c.createdAt),
                                    read: false
                                });
                            }
                        });
                    }
                }
            } catch (error) {
                console.error('Failed to fetch cases for reminders', error);
            }

            setNotifications(newNotifications);
            setUnreadCount(newNotifications.filter(n => !n.read).length);
        } catch (error) {
            console.error('Failed to fetch notifications', error);
            setNotifications([]);
            setUnreadCount(0);
        }
    };

    const markAsRead = (id) => {
        setNotifications(prev =>
            prev.map(n => n.id === id ? { ...n, read: true } : n)
        );
        setUnreadCount(prev => Math.max(0, prev - 1));
    };

    const markAllAsRead = () => {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
        setUnreadCount(0);
    };

    const getIcon = (type) => {
        switch (type) {
            case 'warning': return <AlertTriangle size={20} />;
            case 'info': return <Info size={20} />;
            case 'success': return <CheckCircle size={20} />;
            default: return <Bell size={20} />;
        }
    };

    return (
        <div className={styles.container}>
            <button
                className={styles.bellButton}
                onClick={() => setIsOpen(!isOpen)}
            >
                <Bell size={20} />
                {unreadCount > 0 && (
                    <span className={styles.badge}>{unreadCount}</span>
                )}
            </button>

            {isOpen && (
                <div className={styles.dropdown}>
                    <div className={styles.header}>
                        <h3>Notifications</h3>
                        <div className={styles.headerActions}>
                            {unreadCount > 0 && (
                                <button onClick={markAllAsRead} className={styles.markAllBtn}>
                                    Mark all read
                                </button>
                            )}
                            <button onClick={() => setIsOpen(false)} className={styles.closeBtn}>
                                <X size={16} />
                            </button>
                        </div>
                    </div>

                    <div className={styles.list}>
                        {notifications.length === 0 ? (
                            <div className={styles.empty}>
                                <Bell size={32} />
                                <p>No notifications</p>
                            </div>
                        ) : (
                            notifications.map(notif => (
                                <div
                                    key={notif.id}
                                    className={`${styles.item} ${notif.read ? styles.read : ''}`}
                                    onClick={() => markAsRead(notif.id)}
                                >
                                    <div className={`${styles.icon} ${styles[notif.type]}`}>
                                        {getIcon(notif.type)}
                                    </div>
                                    <div className={styles.content}>
                                        <h4>{notif.title}</h4>
                                        <p>{notif.message}</p>
                                        <span className={styles.time}>
                                            <Clock size={12} />
                                            {new Date(notif.timestamp).toLocaleTimeString()}
                                        </span>
                                    </div>
                                    {!notif.read && <div className={styles.unreadDot} />}
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Notifications;
