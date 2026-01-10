import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, User } from 'lucide-react';
import styles from './Login.module.css';

const Login = ({ onLogin }) => {
    const navigate = useNavigate();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    // Demo users with different roles
    const users = {
        'admin': { password: 'admin123', role: 'ADMIN', name: 'Admin User' },
        'dca1': { password: 'dca123', role: 'DCA', name: 'DCA Agent', dcaId: 'dca-1' },
        'dca2': { password: 'dca123', role: 'DCA', name: 'DCA Agent', dcaId: 'dca-2' },
        'manager': { password: 'manager123', role: 'MANAGER', name: 'Operations Manager' }
    };

    const handleLogin = (e) => {
        e.preventDefault();
        setError('');

        const user = users[username.toLowerCase()];

        if (!user || user.password !== password) {
            setError('Invalid username or password');
            return;
        }

        // Store user info in localStorage
        const userInfo = {
            username,
            role: user.role,
            name: user.name,
            dcaId: user.dcaId
        };

        localStorage.setItem('user', JSON.stringify(userInfo));
        onLogin(userInfo);

        // Redirect based on role
        if (user.role === 'DCA') {
            navigate(`/dca-portal/${user.dcaId}`);
        } else {
            navigate('/');
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.loginBox}>
                <div className={styles.header}>
                    <h1 className={styles.title}>FedEx <span className={styles.highlight}>DCA</span></h1>
                    <p className={styles.subtitle}>Debt Collection Management Platform</p>
                </div>

                <form onSubmit={handleLogin} className={styles.form}>
                    <div className={styles.inputGroup}>
                        <User size={20} className={styles.icon} />
                        <input
                            type="text"
                            placeholder="Username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className={styles.input}
                            required
                        />
                    </div>

                    <div className={styles.inputGroup}>
                        <Lock size={20} className={styles.icon} />
                        <input
                            type="password"
                            placeholder="Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className={styles.input}
                            required
                        />
                    </div>

                    {error && <div className={styles.error}>{error}</div>}

                    <button type="submit" className={styles.loginBtn}>
                        Sign In
                    </button>
                </form>

                {/* <div className={styles.demoCredentials}>
                    <h3>Demo Credentials:</h3>
                    <div className={styles.credList}>
                        <div><strong>Admin:</strong> admin / admin123</div>
                        <div><strong>DCA Agent 1:</strong> dca1 / dca123</div>
                        <div><strong>DCA Agent 2:</strong> dca2 / dca123</div>
                        <div><strong>Manager:</strong> manager / manager123</div>
                    </div>
                </div> */}
            </div>
        </div>
    );
};

export default Login;
