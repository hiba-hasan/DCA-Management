import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Filter, ArrowUpDown, Trash2 } from 'lucide-react';
import styles from './CaseManager.module.css';

const CaseManager = () => {
    const navigate = useNavigate();
    const [cases, setCases] = useState([]);
    const [filteredCases, setFilteredCases] = useState([]);
    const [deleteConfirm, setDeleteConfirm] = useState(null); // { caseId, customer }
    const [filters, setFilters] = useState({
        status: 'all',
        priority: 'all',
        search: ''
    });

    useEffect(() => {
        fetchCases();
    }, []);

    useEffect(() => {
        applyFilters();
    }, [cases, filters]);

    const fetchCases = async () => {
        try {
            const res = await fetch('http://localhost:3000/api/cases');
            const data = await res.json();
            setCases(data);
        } catch (error) {
            console.error('Failed to fetch cases', error);
        }
    };

    const applyFilters = () => {
        let filtered = [...cases];

        if (filters.status !== 'all') {
            filtered = filtered.filter(c => c.status === filters.status);
        }

        if (filters.priority !== 'all') {
            filtered = filtered.filter(c => c.priority === filters.priority);
        }

        if (filters.search) {
            const search = filters.search.toLowerCase();
            filtered = filtered.filter(c =>
                c.caseId.toLowerCase().includes(search) ||
                c.customer.toLowerCase().includes(search) ||
                c.invoiceId.toLowerCase().includes(search)
            );
        }

        setFilteredCases(filtered);
    };

    const handleFilterChange = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    };

    const getPriorityClass = (priority) => {
        const map = {
            'High': styles.high,
            'Medium': styles.medium,
            'Low': styles.low
        };
        return map[priority] || '';
    };

    const getStatusClass = (status) => {
        const map = {
            'NEW': styles.statusNew,
            'ASSIGNED': styles.statusAssigned,
            'IN_PROGRESS': styles.statusProgress,
            'CLOSED': styles.statusClosed
        };
        return map[status] || '';
    };

    const handleDelete = async (caseId) => {
        try {
            const user = JSON.parse(localStorage.getItem('user') || '{}');

            console.log('Deleting case:', caseId, 'by', user.username);

            const res = await fetch(`http://localhost:3000/api/cases/${caseId}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    deletedBy: user.username || 'ADMIN'
                })
            });

            const data = await res.json();
            console.log('Delete response:', data);

            if (res.ok) {
                // Remove from local state
                setCases(prev => prev.filter(c => c.caseId !== caseId));
                setDeleteConfirm(null);
                alert('Case deleted successfully');
            } else {
                const errorMsg = data.error || 'Failed to delete case';
                console.error('Delete failed:', errorMsg);
                alert(`Failed to delete case: ${errorMsg}`);
            }
        } catch (error) {
            console.error('Error deleting case:', error);
            alert(`Error deleting case: ${error.message}`);
        }
    };

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <div>
                    <h1 className={styles.title}>Case Management</h1>
                    <p className={styles.subtitle}>Manage and track all debt collection cases</p>
                </div>
            </header>

            <div className={styles.filterBar}>
                <div className={styles.searchBox}>
                    <Search size={20} />
                    <input
                        type="text"
                        placeholder="Search by Case ID, Customer, or Invoice..."
                        value={filters.search}
                        onChange={(e) => handleFilterChange('search', e.target.value)}
                        className={styles.searchInput}
                    />
                </div>

                <select
                    value={filters.status}
                    onChange={(e) => handleFilterChange('status', e.target.value)}
                    className={styles.select}
                >
                    <option value="all">All Statuses</option>
                    <option value="NEW">New</option>
                    <option value="ASSIGNED">Assigned</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="CLOSED">Closed</option>
                </select>

                <select
                    value={filters.priority}
                    onChange={(e) => handleFilterChange('priority', e.target.value)}
                    className={styles.select}
                >
                    <option value="all">All Priorities</option>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                </select>
            </div>

            <div className={styles.stats}>
                <div className={styles.stat}>
                    <span className={styles.statLabel}>Total Cases</span>
                    <span className={styles.statValue}>{filteredCases.length}</span>
                </div>
                <div className={styles.stat}>
                    <span className={styles.statLabel}>High Priority</span>
                    <span className={styles.statValue}>{filteredCases.filter(c => c.priority === 'High').length}</span>
                </div>
                <div className={styles.stat}>
                    <span className={styles.statLabel}>In Progress</span>
                    <span className={styles.statValue}>{filteredCases.filter(c => c.status === 'IN_PROGRESS').length}</span>
                </div>
                <div className={styles.stat}>
                    <span className={styles.statLabel}>Closed</span>
                    <span className={styles.statValue}>{filteredCases.filter(c => c.status === 'CLOSED').length}</span>
                </div>
            </div>

            <div className={styles.tableCard}>
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th>Case ID</th>
                            <th>Customer</th>
                            <th>Invoice</th>
                            <th>Amount</th>
                            <th>Priority</th>
                            <th>Risk Score</th>
                            <th>Status</th>
                            <th>Assigned DCA</th>
                            <th>Days Overdue</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredCases.length === 0 ? (
                            <tr>
                                <td colSpan="10" className={styles.empty}>
                                    No cases found. Try adjusting your filters or run RPA ingestion.
                                </td>
                            </tr>
                        ) : (
                            filteredCases.map((c) => (
                                <tr key={c.caseId} className={styles.row}>
                                    <td className={styles.caseId}>{c.caseId}</td>
                                    <td>{c.customer}</td>
                                    <td className={styles.invoice}>{c.invoiceId}</td>
                                    <td className={styles.amount}>${c.amount.toLocaleString()}</td>
                                    <td>
                                        <span className={`${styles.priorityBadge} ${getPriorityClass(c.priority)}`}>
                                            {c.priority}
                                        </span>
                                    </td>
                                    <td>{c.riskScore}/100</td>
                                    <td>
                                        <span className={`${styles.statusBadge} ${getStatusClass(c.status)}`}>
                                            {c.status}
                                        </span>
                                    </td>
                                    <td>{c.assignedToName || 'Unassigned'}</td>
                                    <td>{c.daysOverdue} days</td>
                                    <td>
                                        <div style={{ display: 'flex', gap: '8px' }}>
                                            <button
                                                className={styles.viewBtn}
                                                onClick={() => navigate(`/cases/${c.caseId}`)}
                                            >
                                                View
                                            </button>
                                            <button
                                                className={styles.deleteBtn}
                                                onClick={() => setDeleteConfirm({ caseId: c.caseId, customer: c.customer })}
                                                title="Delete case"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Delete Confirmation Modal */}
            {deleteConfirm && (
                <div className={styles.modal} onClick={() => setDeleteConfirm(null)}>
                    <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
                        <h2 className={styles.modalTitle}>Delete Case</h2>
                        <p className={styles.modalText}>
                            Are you sure you want to delete case <strong>{deleteConfirm.caseId}</strong> for customer <strong>{deleteConfirm.customer}</strong>?
                        </p>
                        <p className={styles.modalWarning}>
                            ⚠️ This action cannot be undone. All case data and SLA timers will be permanently removed.
                        </p>
                        <div className={styles.modalActions}>
                            <button
                                className={styles.confirmDeleteBtn}
                                onClick={() => handleDelete(deleteConfirm.caseId)}
                            >
                                Delete Case
                            </button>
                            <button
                                className={styles.cancelBtn}
                                onClick={() => setDeleteConfirm(null)}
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

export default CaseManager;
