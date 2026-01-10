import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, FileText, Activity, Settings, BarChart2, AlertTriangle, LogOut } from 'lucide-react';
import styles from './Sidebar.module.css';

const Sidebar = ({ user, onLogout }) => {
    const navItems = [
        { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
        { icon: Activity, label: 'Live Recovery', path: '/live' },
        { icon: FileText, label: 'Case Manager', path: '/cases' },
        { icon: Users, label: 'DCA Network', path: '/dca-network' },
        { icon: BarChart2, label: 'Analytics', path: '/analytics' },
        { icon: AlertTriangle, label: 'Escalations', path: '/escalations' },
        { icon: Settings, label: 'Settings', path: '/settings' },
    ];

    // Filter nav items based on user role
    const filteredNavItems = user?.role === 'DCA'
        ? navItems.filter(item => item.path === `/dca-portal/${user.dcaId}` || item.path === '/settings')
        : navItems;

    return (
        <div className={styles.sidebar}>
            <div className={styles.logo}>
                <span className={styles.logoText}>FedEx <span className={styles.highlight}>DCA</span></span>
            </div>

            <nav className={styles.nav}>
                {user?.role === 'DCA' ? (
                    <NavLink
                        to={`/dca-portal/${user.dcaId}`}
                        className={({ isActive }) =>
                            isActive ? `${styles.item} ${styles.active}` : styles.item
                        }
                    >
                        <FileText size={20} />
                        <span className={styles.label}>My Worklist</span>
                    </NavLink>
                ) : (
                    filteredNavItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) =>
                                isActive ? `${styles.item} ${styles.active}` : styles.item
                            }
                        >
                            <item.icon size={20} />
                            <span className={styles.label}>{item.label}</span>
                        </NavLink>
                    ))
                )}
            </nav>

            <div className={styles.footer}>
                <div className={styles.user}>
                    <div className={styles.avatar}>
                        {user?.name?.charAt(0) || 'U'}
                    </div>
                    <div className={styles.userInfo}>
                        <span className={styles.userName}>{user?.name || 'User'}</span>
                        <span className={styles.userRole}>{user?.role || 'Role'}</span>
                    </div>
                </div>
                <button onClick={onLogout} className={styles.logoutBtn} title="Logout">
                    <LogOut size={18} />
                </button>
            </div>
        </div>
    );
};

export default Sidebar;
