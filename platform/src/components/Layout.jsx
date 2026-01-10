import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Notifications from './Notifications';

const Layout = ({ user, onLogout }) => {
    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-app)' }}>
            <Sidebar user={user} onLogout={onLogout} />
            <main style={{ marginLeft: '260px', flex: 1, padding: '32px', position: 'relative' }}>
                <div style={{ position: 'absolute', top: '32px', right: '32px', zIndex: 100 }}>
                    <Notifications />
                </div>
                <Outlet />
            </main>
        </div>
    );
};

export default Layout;
