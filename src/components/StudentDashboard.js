import React, { useEffect, useState } from 'react';
import axios from 'axios';
import StudentForm from './StudentForm';

const API_URL = 'http://127.0.0.1:8000/api/students/';

function StudentDashboard() {
    const [students, setStudents] = useState([]);
    const [editingStudent, setEditingStudent] = useState(null);
    const [reload, setReload] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [sortBy, setSortBy] = useState('name');

    useEffect(() => {
        axios.get(API_URL)
            .then(response => setStudents(response.data))
            .catch(error => console.error('Error fetching data:', error));
    }, [reload]);

    const handleDelete = (id) => {
        if (window.confirm('Are you sure to delete this student?')) {
            axios.delete(`${API_URL}${id}/`)
                .then(() => {
                    alert('Student deleted!');
                    setReload(!reload);
                })
                .catch(error => console.error('Delete error:', error));
        }
    };

    // Advanced filtering and sorting
    const filteredStudents = students
        .filter(student => {
            const matchesSearch = student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                student.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                student.course.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesStatus = filterStatus === 'all' || student.status === filterStatus;
            return matchesSearch && matchesStatus;
        })
        .sort((a, b) => {
            if (sortBy === 'name') return a.name.localeCompare(b.name);
            if (sortBy === 'marks') return b.marks - a.marks;
            if (sortBy === 'course') return a.course.localeCompare(b.course);
            return 0;
        });

    // Calculate statistics
    const stats = {
        total: students.length,
        enrolled: students.filter(s => s.status === 'enrolled').length,
        completed: students.filter(s => s.status === 'completed').length,
        dropped: students.filter(s => s.status === 'dropped').length,
        averageMarks: students.length > 0 
            ? (students.reduce((sum, s) => sum + s.marks, 0) / students.length).toFixed(1)
            : 0
    };

    return (
        <div style={styles.pageContainer}>
            {/* Top Navigation Bar */}
            <div style={styles.topNav}>
                <div style={styles.navBrand}>
                    <svg style={styles.brandIcon} width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M22 10v6M2 10l10-5 10 5-10 5z"></path>
                        <path d="M6 12v5c3 3 9 3 12 0v-5"></path>
                    </svg>
                    <div>
                        <h1 style={styles.brandTitle}>Student Management</h1>
                        <p style={styles.brandSubtitle}>Academic Dashboard</p>
                    </div>
                </div>
                <div style={styles.navActions}>
                    <div style={styles.userProfile}>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                            <circle cx="12" cy="7" r="4"></circle>
                        </svg>
                        <span style={styles.userName}>Admin</span>
                    </div>
                </div>
            </div>

            <div style={styles.container}>
                {/* Statistics Cards */}
                <div style={styles.statsGrid}>
                    <div style={{...styles.statCard, ...styles.statCardBlue}}>
                        <div style={styles.statIcon}>
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                                <circle cx="9" cy="7" r="4"></circle>
                                <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                            </svg>
                        </div>
                        <div style={styles.statContent}>
                            <p style={styles.statLabel}>Total Students</p>
                            <h3 style={styles.statValue}>{stats.total}</h3>
                        </div>
                    </div>

                    <div style={{...styles.statCard, ...styles.statCardGreen}}>
                        <div style={styles.statIcon}>
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                                <polyline points="22 4 12 14.01 9 11.01"></polyline>
                            </svg>
                        </div>
                        <div style={styles.statContent}>
                            <p style={styles.statLabel}>Enrolled</p>
                            <h3 style={styles.statValue}>{stats.enrolled}</h3>
                        </div>
                    </div>

                    <div style={{...styles.statCard, ...styles.statCardPurple}}>
                        <div style={styles.statIcon}>
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M22 12h-4l-3 9L9 3l-3 9H2"></path>
                            </svg>
                        </div>
                        <div style={styles.statContent}>
                            <p style={styles.statLabel}>Average Marks</p>
                            <h3 style={styles.statValue}>{stats.averageMarks}%</h3>
                        </div>
                    </div>

                    <div style={{...styles.statCard, ...styles.statCardOrange}}>
                        <div style={styles.statIcon}>
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
                            </svg>
                        </div>
                        <div style={styles.statContent}>
                            <p style={styles.statLabel}>Completed</p>
                            <h3 style={styles.statValue}>{stats.completed}</h3>
                        </div>
                    </div>
                </div>

                {/* Form Section */}
                <div style={styles.formSection}>
                    <StudentForm
                        selectedStudent={editingStudent}
                        onSuccess={() => setReload(!reload)}
                        clearSelection={() => setEditingStudent(null)}
                    />
                </div>

                {/* Filters and Search */}
                <div style={styles.controlsSection}>
                    <div style={styles.controlsLeft}>
                        <div style={styles.searchWrapper}>
                            <svg style={styles.searchIcon} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <circle cx="11" cy="11" r="8"></circle>
                                <path d="m21 21-4.35-4.35"></path>
                            </svg>
                            <input
                                type="text"
                                placeholder="Search by name, email, or course..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                style={styles.searchInput}
                            />
                            {searchQuery && (
                                <button 
                                    style={styles.clearButton}
                                    onClick={() => setSearchQuery('')}
                                >
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <line x1="18" y1="6" x2="6" y2="18"></line>
                                        <line x1="6" y1="6" x2="18" y2="18"></line>
                                    </svg>
                                </button>
                            )}
                        </div>
                    </div>

                    <div style={styles.controlsRight}>
                        <div style={styles.filterGroup}>
                            <label style={styles.filterLabel}>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon>
                                </svg>
                                Status
                            </label>
                            <select
                                value={filterStatus}
                                onChange={(e) => setFilterStatus(e.target.value)}
                                style={styles.filterSelect}
                            >
                                <option value="all">All Status</option>
                                <option value="enrolled">Enrolled</option>
                                <option value="completed">Completed</option>
                                <option value="dropped">Dropped</option>
                            </select>
                        </div>

                        <div style={styles.filterGroup}>
                            <label style={styles.filterLabel}>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <line x1="3" y1="6" x2="21" y2="6"></line>
                                    <line x1="7" y1="12" x2="17" y2="12"></line>
                                    <line x1="10" y1="18" x2="14" y2="18"></line>
                                </svg>
                                Sort By
                            </label>
                            <select
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}
                                style={styles.filterSelect}
                            >
                                <option value="name">Name</option>
                                <option value="marks">Marks</option>
                                <option value="course">Course</option>
                            </select>
                        </div>
                    </div>
                </div>

                <div style={styles.resultsInfo}>
                    <span style={styles.resultCount}>
                        Showing {filteredStudents.length} of {students.length} students
                    </span>
                </div>

                {/* Table Section */}
                <div style={styles.tableCard}>
                    {filteredStudents.length === 0 ? (
                        <div style={styles.emptyState}>
                            <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="#cbd5e0" strokeWidth="1.5">
                                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
                                <circle cx="9" cy="7" r="4"></circle>
                                <line x1="19" y1="8" x2="19" y2="14"></line>
                                <line x1="22" y1="11" x2="16" y2="11"></line>
                            </svg>
                            <p style={styles.emptyText}>No students found</p>
                            <p style={styles.emptySubtext}>
                                {searchQuery || filterStatus !== 'all' 
                                    ? 'Try adjusting your search or filters' 
                                    : 'Add your first student to get started'}
                            </p>
                        </div>
                    ) : (
                        <div style={styles.tableWrapper}>
                            <table style={styles.table}>
                                <thead>
                                    <tr>
                                        <th style={styles.th}>
                                            <div style={styles.thContent}>
                                                ID
                                            </div>
                                        </th>
                                        <th style={styles.th}>
                                            <div style={styles.thContent}>
                                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                                                    <circle cx="12" cy="7" r="4"></circle>
                                                </svg>
                                                Name
                                            </div>
                                        </th>
                                        <th style={styles.th}>
                                            <div style={styles.thContent}>
                                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                                                    <polyline points="22,6 12,13 2,6"></polyline>
                                                </svg>
                                                Email
                                            </div>
                                        </th>
                                        <th style={styles.th}>
                                            <div style={styles.thContent}>
                                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
                                                    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
                                                </svg>
                                                Course
                                            </div>
                                        </th>
                                        <th style={styles.th}>
                                            <div style={styles.thContent}>
                                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"></path>
                                                </svg>
                                                Marks
                                            </div>
                                        </th>
                                        <th style={styles.th}>
                                            <div style={styles.thContent}>
                                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                    <circle cx="12" cy="12" r="10"></circle>
                                                    <polyline points="12 6 12 12 16 14"></polyline>
                                                </svg>
                                                Status
                                            </div>
                                        </th>
                                        <th style={{...styles.th, textAlign: 'center'}}>
                                            <div style={{...styles.thContent, justifyContent: 'center'}}>
                                                Actions
                                            </div>
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredStudents.map(student => (
                                        <tr 
                                            key={student.id} 
                                            style={styles.tr}
                                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'}
                                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                        >
                                            <td style={styles.td}>
                                                <span style={styles.idBadge}>#{student.id}</span>
                                            </td>
                                            <td style={{...styles.td, fontWeight: '600', color: '#1e293b'}}>
                                                {student.name}
                                            </td>
                                            <td style={styles.td}>
                                                <span style={styles.emailText}>{student.email}</span>
                                            </td>
                                            <td style={styles.td}>
                                                <span style={styles.courseText}>{student.course}</span>
                                            </td>
                                            <td style={styles.td}>
                                                <div style={styles.marksContainer}>
                                                    <span style={{
                                                        ...styles.marksBadge,
                                                        backgroundColor: student.marks >= 90 ? '#d4edda' :
                                                                       student.marks >= 75 ? '#d1ecf1' :
                                                                       student.marks >= 60 ? '#fff3cd' : '#f8d7da',
                                                        color: student.marks >= 90 ? '#155724' :
                                                               student.marks >= 75 ? '#0c5460' :
                                                               student.marks >= 60 ? '#856404' : '#721c24'
                                                    }}>
                                                        {student.marks}%
                                                    </span>
                                                    <div style={{
                                                        ...styles.progressBar,
                                                        width: `${student.marks}%`,
                                                        backgroundColor: student.marks >= 90 ? '#28a745' :
                                                                       student.marks >= 75 ? '#17a2b8' :
                                                                       student.marks >= 60 ? '#ffc107' : '#dc3545'
                                                    }}></div>
                                                </div>
                                            </td>
                                            <td style={styles.td}>
                                                <span style={{
                                                    ...styles.statusBadge,
                                                    backgroundColor: student.status === 'enrolled' ? '#e7f3ff' :
                                                        student.status === 'dropped' ? '#ffe2e5' : '#e1f5e6',
                                                    color: student.status === 'enrolled' ? '#004085' :
                                                        student.status === 'dropped' ? '#721c24' : '#155724',
                                                    borderColor: student.status === 'enrolled' ? '#b8daff' :
                                                        student.status === 'dropped' ? '#f5c6cb' : '#c3e6cb'
                                                }}>
                                                    <span style={styles.statusDot}></span>
                                                    {student.status.charAt(0).toUpperCase() + student.status.slice(1)}
                                                </span>
                                            </td>
                                            <td style={{...styles.td, textAlign: 'center'}}>
                                                <div style={styles.actionButtons}>
                                                    <button 
                                                        onClick={() => setEditingStudent(student)}
                                                        style={styles.editButton}
                                                        onMouseEnter={(e) => {
                                                            e.target.style.backgroundColor = '#0056b3';
                                                            e.target.style.transform = 'translateY(-2px)';
                                                            e.target.style.boxShadow = '0 4px 12px rgba(0,123,255,0.25)';
                                                        }}
                                                        onMouseLeave={(e) => {
                                                            e.target.style.backgroundColor = '#007bff';
                                                            e.target.style.transform = 'translateY(0)';
                                                            e.target.style.boxShadow = 'none';
                                                        }}
                                                        title="Edit student"
                                                    >
                                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                                                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                                                        </svg>
                                                        Edit
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(student.id)}
                                                        style={styles.deleteButton}
                                                        onMouseEnter={(e) => {
                                                            e.target.style.backgroundColor = '#c82333';
                                                            e.target.style.transform = 'translateY(-2px)';
                                                            e.target.style.boxShadow = '0 4px 12px rgba(220,53,69,0.25)';
                                                        }}
                                                        onMouseLeave={(e) => {
                                                            e.target.style.backgroundColor = '#dc3545';
                                                            e.target.style.transform = 'translateY(0)';
                                                            e.target.style.boxShadow = 'none';
                                                        }}
                                                        title="Delete student"
                                                    >
                                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                            <polyline points="3 6 5 6 21 6"></polyline>
                                                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                                        </svg>
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {/* Footer */}
            <div style={styles.footer}>
                <p style={styles.footerText}>
                    © 2025 Student Management System. All rights reserved.
                </p>
            </div>
        </div>
    );
}

const styles = {
    pageContainer: {
        minHeight: '100vh',
        backgroundColor: '#f1f5f9',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'
    },
    topNav: {
        backgroundColor: 'white',
        padding: '16px 32px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        position: 'sticky',
        top: 0,
        zIndex: 1000,
        borderBottom: '1px solid #e2e8f0'
    },
    navBrand: {
        display: 'flex',
        alignItems: 'center',
        gap: '16px'
    },
    brandIcon: {
        color: '#3b82f6',
        filter: 'drop-shadow(0 2px 4px rgba(59,130,246,0.2))'
    },
    brandTitle: {
        fontSize: '22px',
        fontWeight: '700',
        color: '#1e293b',
        margin: 0,
        letterSpacing: '-0.5px'
    },
    brandSubtitle: {
        fontSize: '13px',
        color: '#64748b',
        margin: 0,
        marginTop: '2px'
    },
    navActions: {
        display: 'flex',
        alignItems: 'center',
        gap: '16px'
    },
    userProfile: {
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        padding: '8px 16px',
        backgroundColor: '#f8fafc',
        borderRadius: '20px',
        color: '#475569'
    },
    userName: {
        fontSize: '14px',
        fontWeight: '600'
    },
    container: {
        maxWidth: '1400px',
        margin: '0 auto',
        padding: '32px 24px'
    },
    statsGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
        gap: '20px',
        marginBottom: '32px'
    },
    statCard: {
        backgroundColor: 'white',
        borderRadius: '16px',
        padding: '24px',
        display: 'flex',
        alignItems: 'center',
        gap: '20px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
        border: '1px solid #e2e8f0',
        transition: 'all 0.3s ease'
    },
    statCardBlue: {
        borderLeft: '4px solid #3b82f6'
    },
    statCardGreen: {
        borderLeft: '4px solid #10b981'
    },
    statCardPurple: {
        borderLeft: '4px solid #8b5cf6'
    },
    statCardOrange: {
        borderLeft: '4px solid #f59e0b'
    },
    statIcon: {
        width: '56px',
        height: '56px',
        borderRadius: '12px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#f1f5f9',
        color: '#475569'
    },
    statContent: {
        flex: 1
    },
    statLabel: {
        fontSize: '13px',
        color: '#64748b',
        margin: 0,
        marginBottom: '6px',
        fontWeight: '500',
        textTransform: 'uppercase',
        letterSpacing: '0.5px'
    },
    statValue: {
        fontSize: '28px',
        fontWeight: '700',
        color: '#1e293b',
        margin: 0
    },
    formSection: {
        backgroundColor: 'white',
        borderRadius: '16px',
        padding: '32px',
        marginBottom: '32px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
        border: '1px solid #e2e8f0'
    },
    controlsSection: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '20px',
        flexWrap: 'wrap',
        gap: '16px'
    },
    controlsLeft: {
        flex: '1',
        minWidth: '300px',
        maxWidth: '600px'
    },
    controlsRight: {
        display: 'flex',
        gap: '12px',
        flexWrap: 'wrap'
    },
    searchWrapper: {
        position: 'relative',
        width: '100%'
    },
    searchIcon: {
        position: 'absolute',
        left: '16px',
        top: '50%',
        transform: 'translateY(-50%)',
        color: '#94a3b8',
        pointerEvents: 'none'
    },
    searchInput: {
        width: '100%',
        padding: '14px 48px 14px 48px',
        border: '2px solid #e2e8f0',
        borderRadius: '12px',
        fontSize: '15px',
        transition: 'all 0.3s ease',
        boxSizing: 'border-box',
        outline: 'none',
        backgroundColor: 'white',
        color: '#1e293b'
    },
    clearButton: {
        position: 'absolute',
        right: '12px',
        top: '50%',
        transform: 'translateY(-50%)',
        background: 'none',
        border: 'none',
        cursor: 'pointer',
        padding: '4px',
        color: '#94a3b8',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: '4px',
        transition: 'all 0.2s ease'
    },
    filterGroup: {
        display: 'flex',
        flexDirection: 'column',
        gap: '6px'
    },
    filterLabel: {
        fontSize: '12px',
        fontWeight: '600',
        color: '#64748b',
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        textTransform: 'uppercase',
        letterSpacing: '0.5px'
    },
    filterSelect: {
        padding: '10px 16px',
        border: '2px solid #e2e8f0',
        borderRadius: '10px',
        fontSize: '14px',
        transition: 'all 0.3s ease',
        outline: 'none',
        backgroundColor: 'white',
        cursor: 'pointer',
        fontWeight: '500',
        color: '#475569',
        minWidth: '150px'
    },
    resultsInfo: {
        marginBottom: '16px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
    },
    resultCount: {
        fontSize: '14px',
        color: '#64748b',
        fontWeight: '500'
    },
    tableCard: {
        backgroundColor: 'white',
        borderRadius: '16px',
        overflow: 'hidden',
        boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
        border: '1px solid #e2e8f0'
    },
    tableWrapper: {
        overflowX:'scroll',
width: '100%'
},
table: {
width: '100%',
borderCollapse: 'collapse',
minWidth: '800px'
},
th: {
textAlign: 'left',
padding: '16px',
fontSize: '13px',
color: '#64748b',
fontWeight: '600',
textTransform: 'uppercase',
letterSpacing: '0.5px',
borderBottom: '1px solid #e2e8f0'
},
thContent: {
display: 'flex',
alignItems: 'center',
gap: '6px'
},
tr: {
transition: 'background-color 0.2s ease'
},
td: {
padding: '14px 16px',
fontSize: '14px',
color: '#1e293b',
borderBottom: '1px solid #e2e8f0',
verticalAlign: 'middle'
},
idBadge: {
fontSize: '12px',
fontWeight: '600',
color: '#94a3b8'
},
emailText: {
fontSize: '14px',
color: '#475569'
},
courseText: {
fontSize: '14px',
fontWeight: '500',
color: '#1e293b'
},
marksContainer: {
display: 'flex',
alignItems: 'center',
gap: '8px'
},
marksBadge: {
padding: '4px 8px',
borderRadius: '8px',
fontWeight: '600',
fontSize: '12px'
},
progressBar: {
height: '6px',
borderRadius: '4px',
flex: 1
},
statusBadge: {
display: 'inline-flex',
alignItems: 'center',
gap: '6px',
padding: '4px 10px',
fontSize: '12px',
fontWeight: '600',
borderRadius: '12px',
border: '1px solid'
},
statusDot: {
width: '6px',
height: '6px',
borderRadius: '50%',
display: 'inline-block'
},
actionButtons: {
display: 'flex',
justifyContent: 'center',
gap: '8px'
},
editButton: {
display: 'flex',
alignItems: 'center',
gap: '4px',
padding: '6px 10px',
backgroundColor: '#007bff',
color: 'white',
border: 'none',
borderRadius: '8px',
cursor: 'pointer',
fontSize: '12px',
fontWeight: '600',
transition: 'all 0.2s ease'
},
deleteButton: {
display: 'flex',
alignItems: 'center',
gap: '4px',
padding: '6px 10px',
backgroundColor: '#dc3545',
color: 'white',
border: 'none',
borderRadius: '8px',
cursor: 'pointer',
fontSize: '12px',
fontWeight: '600',
transition: 'all 0.2s ease'
},
emptyState: {
display: 'flex',
flexDirection: 'column',
alignItems: 'center',
justifyContent: 'center',
padding: '40px',
color: '#cbd5e0'
},
emptyText: {
fontSize: '18px',
fontWeight: '600',
margin: '12px 0 4px'
},
emptySubtext: {
fontSize: '14px',
textAlign: 'center'
},
footer: {
marginTop: '40px',
padding: '16px 0',
textAlign: 'center',
backgroundColor: '#f8fafc',
borderTop: '1px solid #e2e8f0'
},
footerText: {
fontSize: '13px',
color: '#94a3b8',
margin: 0
}
};

export default StudentDashboard;