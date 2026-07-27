/**
 * main.js - Enterprise Employee Portal Logic
 */

// --- Mock Data ---
const employees = [
    { id: 'EMP001', name: 'Eleanor Pena', role: 'Senior Product Designer', department: 'Design', status: 'Active', email: 'eleanor.p@nexuscorp.com', phone: '+1 (555) 123-4567', location: 'New York, USA', joined: '2023-01-15' },
    { id: 'EMP002', name: 'Guy Hawkins', role: 'Frontend Engineer', department: 'Engineering', status: 'On Leave', email: 'guy.h@nexuscorp.com', phone: '+1 (555) 987-6543', location: 'San Francisco, USA', joined: '2022-08-22' },
    { id: 'EMP003', name: 'Wade Warren', role: 'HR Manager', department: 'HR', status: 'Active', email: 'wade.w@nexuscorp.com', phone: '+1 (555) 456-7890', location: 'London, UK', joined: '2021-11-05' },
    { id: 'EMP004', name: 'Bessie Cooper', role: 'Backend Lead', department: 'Engineering', status: 'Active', email: 'bessie.c@nexuscorp.com', phone: '+1 (555) 234-5678', location: 'Remote', joined: '2020-03-10' },
    { id: 'EMP005', name: 'Ronald Richards', role: 'Product Manager', department: 'Product', status: 'Active', email: 'ronald.r@nexuscorp.com', phone: '+1 (555) 876-5432', location: 'New York, USA', joined: '2023-06-01' },
];

const activities = [
    { type: 'leave', user: 'Guy Hawkins', action: 'Leave request approved', time: '2 hours ago', icon: 'ph-calendar-check', color: 'green' },
    { type: 'system', user: 'System', action: 'Monthly payroll processed', time: '5 hours ago', icon: 'ph-currency-dollar', color: 'blue' },
    { type: 'employee', user: 'Eleanor Pena', action: 'Updated profile information', time: 'Yesterday', icon: 'ph-user-circle', color: 'purple' },
    { type: 'leave', user: 'Savannah Nguyen', action: 'Submitted a new leave request', time: 'Yesterday', icon: 'ph-calendar-minus', color: 'orange' }
];

const leaves = [
    { id: 'LV001', user: 'Savannah Nguyen', type: 'Sick Leave', duration: 'Oct 25 - Oct 26 (2 days)', reason: 'Fever and cold', status: 'pending' },
    { id: 'LV002', user: 'Cameron Williamson', type: 'Annual Leave', duration: 'Nov 1 - Nov 5 (5 days)', reason: 'Family vacation', status: 'pending' },
    { id: 'LV003', user: 'Guy Hawkins', type: 'Personal Leave', duration: 'Oct 24 (1 day)', reason: 'Personal errands', status: 'pending' }
];

const attendance = [
    { user: 'Eleanor Pena', punchIn: '08:55 AM', punchOut: '--:--', total: '4h 30m', status: 'Present' },
    { user: 'Wade Warren', punchIn: '09:05 AM', punchOut: '--:--', total: '4h 20m', status: 'Present' },
    { user: 'Guy Hawkins', punchIn: '--:--', punchOut: '--:--', total: '0h 0m', status: 'On Leave' },
    { user: 'Bessie Cooper', punchIn: '08:30 AM', punchOut: '--:--', total: '4h 55m', status: 'Present' }
];

const payrollData = [
    { id: 'PAY001', empId: 'EMP001', name: 'Eleanor Pena', department: 'Design',      baseSalary: 9500,  taxRate: 0.20, insuranceRate: 0.05, status: 'Paid' },
    { id: 'PAY002', empId: 'EMP002', name: 'Guy Hawkins', department: 'Engineering',  baseSalary: 10200, taxRate: 0.22, insuranceRate: 0.05, status: 'Pending' },
    { id: 'PAY003', empId: 'EMP003', name: 'Wade Warren', department: 'HR',           baseSalary: 7800,  taxRate: 0.18, insuranceRate: 0.05, status: 'Paid' },
    { id: 'PAY004', empId: 'EMP004', name: 'Bessie Cooper', department: 'Engineering',baseSalary: 11500, taxRate: 0.24, insuranceRate: 0.05, status: 'Paid' },
    { id: 'PAY005', empId: 'EMP005', name: 'Ronald Richards', department: 'Product', baseSalary: 9000,  taxRate: 0.20, insuranceRate: 0.05, status: 'Pending' },
];

payrollData.forEach(p => {
    p.deductions = Math.round(p.baseSalary * (p.taxRate + p.insuranceRate));
    p.netPay = p.baseSalary - p.deductions;
});

let activeLeaveStatus = 'pending';

// --- DOM Elements ---
const navLinks = document.querySelectorAll('.nav-link[data-target]');
const views = document.querySelectorAll('.view');
const employeeTableBody = document.getElementById('employee-table-body');
const activityList = document.getElementById('activity-list');
const upcomingLeavesList = document.getElementById('upcoming-leaves-list');
const attendanceTableBody = document.getElementById('attendance-table-body');
const leaveTableBody = document.getElementById('leave-table-body');

const searchInput = document.getElementById('employee-search');
const deptFilter = document.getElementById('department-filter');
const statusFilter = document.getElementById('status-filter');

const profileModal = document.getElementById('profile-modal');
const closeButtons = document.querySelectorAll('.close-modal');
const profileModalBody = document.getElementById('profile-modal-body');

const leaveModal = document.getElementById('leave-modal');
const requestLeaveBtn = document.getElementById('request-leave-btn');
const leaveForm = document.getElementById('leave-request-form');
const leaveEmployeeSelect = document.getElementById('leave-employee-select');

const payrollModal = document.getElementById('payslip-modal');
const payrollModalBody = document.getElementById('payslip-modal-body');
const payrollTableBody = document.getElementById('payroll-table-body');
const payrollSearch = document.getElementById('payroll-search');
const payrollStatusFilter = document.getElementById('payroll-status-filter');

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    initRouting();
    renderEmployees(employees);
    renderDashboard();
    renderAttendance();
    updateLeaveCounters();
    renderLeaves('pending');
    initFilters();
    initModal();
    initLeaveModal();
    renderPayroll(payrollData);
    updatePayrollStats(payrollData);
    initPayrollModule();
});

// --- View Routing ---
function initRouting() {
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Remove active classes
            navLinks.forEach(nav => nav.classList.remove('active'));
            views.forEach(view => view.classList.remove('active'));
            
            // Add active class to clicked link and corresponding view
            link.classList.add('active');
            const targetId = link.getAttribute('data-target');
            document.getElementById(targetId).classList.add('active');
        });
    });
}

// --- Render Functions ---
function getInitials(name) {
    return name.split(' ').map(n => n[0]).join('');
}

function getAvatarColor(name) {
    const colors = ['0D8ABC', '059669', 'EA580C', '9333EA', 'E11D48'];
    const index = name.length % colors.length;
    return colors[index];
}

function renderEmployees(data) {
    employeeTableBody.innerHTML = '';
    
    if (data.length === 0) {
        employeeTableBody.innerHTML = `<tr><td colspan="5" style="text-align: center; padding: 32px; color: var(--text-tertiary);">No employees found matching the criteria.</td></tr>`;
        return;
    }

    data.forEach(emp => {
        const tr = document.createElement('tr');
        const badgeClass = emp.status === 'Active' ? 'badge-success' : 'badge-warning';
        
        tr.innerHTML = `
            <td>
                <div class="employee-cell">
                    <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(emp.name)}&background=${getAvatarColor(emp.name)}&color=fff" alt="${emp.name}" class="avatar">
                    <div class="employee-details">
                        <h4>${emp.name}</h4>
                        <p>${emp.id}</p>
                    </div>
                </div>
            </td>
            <td>${emp.role}</td>
            <td>${emp.department}</td>
            <td><span class="badge ${badgeClass}">${emp.status}</span></td>
            <td>
                <button class="icon-btn view-profile-btn" data-id="${emp.id}" title="View Profile">
                    <i class="ph ph-eye"></i>
                </button>
            </td>
        `;
        employeeTableBody.appendChild(tr);
    });

    // Attach event listeners to new buttons
    document.querySelectorAll('.view-profile-btn').forEach(btn => {
        btn.addEventListener('click', () => openProfile(btn.getAttribute('data-id')));
    });
}

function renderDashboard() {
    // Render Activity
    activityList.innerHTML = '';
    activities.forEach(act => {
        const li = document.createElement('li');
        li.innerHTML = `
            <div class="activity-icon bg-${act.color}-light text-${act.color}">
                <i class="ph ${act.icon}"></i>
            </div>
            <div class="activity-details">
                <p><strong>${act.user}</strong> ${act.action}</p>
                <span>${act.time}</span>
            </div>
        `;
        activityList.appendChild(li);
    });

    // Render Upcoming Leaves
    upcomingLeavesList.innerHTML = '';
    leaves.slice(0, 3).forEach(leave => {
        const li = document.createElement('li');
        li.innerHTML = `
            <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(leave.user)}&background=${getAvatarColor(leave.user)}&color=fff" alt="${leave.user}" class="avatar" style="width:32px; height:32px;">
            <div class="leave-user-info">
                <h4>${leave.user}</h4>
                <p>${leave.type} &bull; ${leave.duration}</p>
            </div>
        `;
        upcomingLeavesList.appendChild(li);
    });
}

function renderAttendance() {
    attendanceTableBody.innerHTML = '';
    attendance.forEach(att => {
        const tr = document.createElement('tr');
        const badgeClass = att.status === 'Present' ? 'badge-success' : 'badge-warning';
        tr.innerHTML = `
            <td>
                <div class="employee-cell">
                    <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(att.user)}&background=${getAvatarColor(att.user)}&color=fff" alt="${att.user}" class="avatar">
                    <div class="employee-details">
                        <h4>${att.user}</h4>
                    </div>
                </div>
            </td>
            <td>${att.punchIn}</td>
            <td>${att.punchOut}</td>
            <td><strong>${att.total}</strong></td>
            <td><span class="badge ${badgeClass}">${att.status}</span></td>
        `;
        attendanceTableBody.appendChild(tr);
    });
}

function updateLeaveCounters() {
    const pendingCount = leaves.filter(l => l.status === 'pending').length;
    const approvedCount = leaves.filter(l => l.status === 'approved').length;
    const rejectedCount = leaves.filter(l => l.status === 'rejected').length;

    const sidebarBadge = document.getElementById('sidebar-leave-badge');
    if (sidebarBadge) {
        sidebarBadge.textContent = pendingCount;
        sidebarBadge.style.display = pendingCount > 0 ? 'inline-flex' : 'none';
    }

    const tabPending = document.getElementById('tab-pending');
    if (tabPending) tabPending.textContent = `Pending Review (${pendingCount})`;

    const tabApproved = document.getElementById('tab-approved');
    if (tabApproved) tabApproved.textContent = `Approved (${approvedCount})`;

    const tabRejected = document.getElementById('tab-rejected');
    if (tabRejected) tabRejected.textContent = `Rejected (${rejectedCount})`;

    const pendingStatVal = document.querySelector('#dashboard .stat-card:nth-child(4) .stat-value');
    if (pendingStatVal) pendingStatVal.textContent = pendingCount;
}

function renderLeaves(statusFilter) {
    activeLeaveStatus = statusFilter || 'pending';
    leaveTableBody.innerHTML = '';
    const filtered = leaves.filter(l => l.status === activeLeaveStatus);
    
    if (filtered.length === 0) {
        leaveTableBody.innerHTML = `<tr><td colspan="5" style="text-align: center; padding: 32px; color: var(--text-tertiary);">No ${activeLeaveStatus} leave requests found.</td></tr>`;
        return;
    }

    filtered.forEach(leave => {
        const tr = document.createElement('tr');
        let actionCol = '';
        if (leave.status === 'pending') {
            actionCol = `
                <div style="display: flex; gap: 8px;">
                    <button class="btn btn-primary approve-leave-btn" data-id="${leave.id}" style="padding: 6px 12px; font-size: 12px;">
                        <i class="ph ph-check"></i> Approve
                    </button>
                    <button class="btn btn-outline reject-leave-btn" data-id="${leave.id}" style="padding: 6px 12px; font-size: 12px; color: var(--danger-color); border-color: var(--danger-color);">
                        <i class="ph ph-x"></i> Reject
                    </button>
                </div>
            `;
        } else if (leave.status === 'approved') {
            actionCol = `<span class="badge badge-success"><i class="ph ph-check-circle" style="margin-right: 4px;"></i> Approved</span>`;
        } else {
            actionCol = `<span class="badge badge-danger"><i class="ph ph-x-circle" style="margin-right: 4px;"></i> Rejected</span>`;
        }

        tr.innerHTML = `
            <td>
                <div class="employee-cell">
                    <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(leave.user)}&background=${getAvatarColor(leave.user)}&color=fff" alt="${leave.user}" class="avatar">
                    <div class="employee-details">
                        <h4>${leave.user}</h4>
                    </div>
                </div>
            </td>
            <td>${leave.type}</td>
            <td>${leave.duration}</td>
            <td><span style="color: var(--text-secondary);">${leave.reason}</span></td>
            <td>${actionCol}</td>
        `;
        leaveTableBody.appendChild(tr);
    });

    // Attach handlers
    document.querySelectorAll('.approve-leave-btn').forEach(btn => {
        btn.addEventListener('click', () => handleLeaveAction(btn.getAttribute('data-id'), 'approved'));
    });

    document.querySelectorAll('.reject-leave-btn').forEach(btn => {
        btn.addEventListener('click', () => handleLeaveAction(btn.getAttribute('data-id'), 'rejected'));
    });
}

function handleLeaveAction(leaveId, action) {
    const leave = leaves.find(l => l.id === leaveId);
    if (!leave) return;

    leave.status = action;
    
    const activityIcon = action === 'approved' ? 'ph-calendar-check' : 'ph-x-circle';
    const activityColor = action === 'approved' ? 'green' : 'orange';
    activities.unshift({
        type: 'leave',
        user: leave.user,
        action: `Leave request (${leave.type}) was ${action}`,
        time: 'Just now',
        icon: activityIcon,
        color: activityColor
    });

    updateLeaveCounters();
    renderDashboard();
    renderLeaves(activeLeaveStatus);
}

// --- Filtering Logic ---
function initFilters() {
    const filterData = () => {
        const query = searchInput.value.toLowerCase();
        const dept = deptFilter.value;
        const status = statusFilter.value;

        const filtered = employees.filter(emp => {
            const matchesSearch = emp.name.toLowerCase().includes(query) || emp.role.toLowerCase().includes(query) || emp.department.toLowerCase().includes(query);
            const matchesDept = dept === 'all' || emp.department === dept;
            const matchesStatus = status === 'all' || emp.status === status;
            return matchesSearch && matchesDept && matchesStatus;
        });

        renderEmployees(filtered);
    };

    searchInput.addEventListener('input', filterData);
    deptFilter.addEventListener('change', filterData);
    statusFilter.addEventListener('change', filterData);
    
    // Leave tabs
    const leaveTabs = document.querySelectorAll('#leaves .tab-btn');
    leaveTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            leaveTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            renderLeaves(tab.getAttribute('data-status'));
        });
    });
}

// --- Modal Logic ---
function initModal() {
    closeButtons.forEach(btn => {
        btn.addEventListener('click', closeAllModals);
    });

    profileModal.addEventListener('click', (e) => {
        if (e.target === profileModal) {
            closeAllModals();
        }
    });
}

function openProfile(empId) {
    const emp = employees.find(e => e.id === empId);
    if (!emp) return;

    const badgeClass = emp.status === 'Active' ? 'badge-success' : 'badge-warning';

    profileModalBody.innerHTML = `
        <div class="profile-header">
            <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(emp.name)}&background=${getAvatarColor(emp.name)}&color=fff&size=128" alt="${emp.name}" class="avatar">
            <h3>${emp.name}</h3>
            <p>${emp.role} &bull; ${emp.department}</p>
            <span class="badge ${badgeClass}">${emp.status}</span>
        </div>
        
        <div class="profile-section">
            <h4>Contact Information</h4>
            <div class="detail-row">
                <span class="detail-label">Email</span>
                <span class="detail-value">${emp.email}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">Phone</span>
                <span class="detail-value">${emp.phone}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">Location</span>
                <span class="detail-value">${emp.location}</span>
            </div>
        </div>

        <div class="profile-section">
            <h4>Employment Details</h4>
            <div class="detail-row">
                <span class="detail-label">Employee ID</span>
                <span class="detail-value">${emp.id}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">Date Joined</span>
                <span class="detail-value">${emp.joined}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">Line Manager</span>
                <span class="detail-value text-link">Jacob Jones</span>
            </div>
        </div>
    `;

    profileModal.classList.add('active');
}

function closeAllModals() {
    profileModal.classList.remove('active');
    if (leaveModal) leaveModal.classList.remove('active');
    if (payrollModal) payrollModal.classList.remove('active');
}

function initLeaveModal() {
    if (requestLeaveBtn) {
        requestLeaveBtn.addEventListener('click', () => {
            if (leaveEmployeeSelect) {
                leaveEmployeeSelect.innerHTML = '<option value="">Select Employee</option>';
                employees.forEach(emp => {
                    const opt = document.createElement('option');
                    opt.value = emp.name;
                    opt.textContent = `${emp.name} (${emp.department})`;
                    leaveEmployeeSelect.appendChild(opt);
                });
            }
            leaveModal.classList.add('active');
        });
    }

    if (leaveModal) {
        leaveModal.addEventListener('click', (e) => {
            if (e.target === leaveModal) {
                closeAllModals();
            }
        });
    }

    if (leaveForm) {
        leaveForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const empName = leaveEmployeeSelect.value;
            const type = document.getElementById('leave-type-select').value;
            const duration = document.getElementById('leave-duration-input').value;
            const reason = document.getElementById('leave-reason-input').value;

            if (!empName || !type || !duration || !reason) return;

            const newLeave = {
                id: `LV00${leaves.length + 1}`,
                user: empName,
                type: type,
                duration: duration,
                reason: reason,
                status: 'pending'
            };

            leaves.unshift(newLeave);

            activities.unshift({
                type: 'leave',
                user: empName,
                action: `Submitted a new ${type} request`,
                time: 'Just now',
                icon: 'ph-calendar-minus',
                color: 'orange'
            });

            leaveForm.reset();
            closeAllModals();

            updateLeaveCounters();
            renderDashboard();
            renderLeaves(activeLeaveStatus);
        });
    }
}

// =============================================
// --- Payroll Module ---
// =============================================

function fmt(amount) {
    return '$' + amount.toLocaleString('en-US');
}

function updatePayrollStats(data) {
    const total      = data.reduce((s, p) => s + p.baseSalary, 0);
    const paid       = data.filter(p => p.status === 'Paid').reduce((s, p) => s + p.netPay, 0);
    const pending    = data.filter(p => p.status === 'Pending').reduce((s, p) => s + p.netPay, 0);
    const deductions = data.reduce((s, p) => s + p.deductions, 0);

    document.getElementById('payroll-total').textContent      = fmt(total);
    document.getElementById('payroll-paid').textContent       = fmt(paid);
    document.getElementById('payroll-pending').textContent    = fmt(pending);
    document.getElementById('payroll-deductions').textContent = fmt(deductions);
}

function renderPayroll(data) {
    if (!payrollTableBody) return;
    payrollTableBody.innerHTML = '';

    if (data.length === 0) {
        payrollTableBody.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:32px;color:var(--text-tertiary);">No payroll records found.</td></tr>`;
        return;
    }

    data.forEach(p => {
        const badgeClass = p.status === 'Paid' ? 'badge-success' : 'badge-warning';
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>
                <div class="employee-cell">
                    <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(p.name)}&background=${getAvatarColor(p.name)}&color=fff" alt="${p.name}" class="avatar">
                    <div class="employee-details"><h4>${p.name}</h4><p>${p.empId}</p></div>
                </div>
            </td>
            <td>${p.department}</td>
            <td><strong>${fmt(p.baseSalary)}</strong></td>
            <td style="color:var(--danger-color);">-${fmt(p.deductions)}</td>
            <td><strong style="color:var(--success-color);">${fmt(p.netPay)}</strong></td>
            <td><span class="badge ${badgeClass}">${p.status}</span></td>
            <td>
                <button class="icon-btn view-payslip-btn" data-id="${p.id}" title="View Payslip">
                    <i class="ph ph-file-text"></i>
                </button>
            </td>
        `;
        payrollTableBody.appendChild(tr);
    });

    document.querySelectorAll('.view-payslip-btn').forEach(btn => {
        btn.addEventListener('click', () => openPayslip(btn.getAttribute('data-id')));
    });
}

function openPayslip(payId) {
    const p = payrollData.find(r => r.id === payId);
    if (!p || !payrollModalBody) return;

    payrollModalBody.innerHTML = `
        <div class="profile-header">
            <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(p.name)}&background=${getAvatarColor(p.name)}&color=fff&size=128" alt="${p.name}" class="avatar">
            <h3>${p.name}</h3>
            <p>${p.empId} &bull; ${p.department}</p>
            <span class="badge ${p.status === 'Paid' ? 'badge-success' : 'badge-warning'}">${p.status}</span>
        </div>

        <div class="profile-section">
            <h4>Pay Period</h4>
            <div class="detail-row">
                <span class="detail-label">Month</span>
                <span class="detail-value">July 2026</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">Pay Date</span>
                <span class="detail-value">${p.status === 'Paid' ? 'Jul 28, 2026' : 'Pending'}</span>
            </div>
        </div>

        <div class="profile-section">
            <h4>Earnings</h4>
            <div class="detail-row">
                <span class="detail-label">Base Salary</span>
                <span class="detail-value"><strong>${fmt(p.baseSalary)}</strong></span>
            </div>
        </div>

        <div class="profile-section">
            <h4>Deductions</h4>
            <div class="detail-row">
                <span class="detail-label">Income Tax (${Math.round(p.taxRate * 100)}%)</span>
                <span class="detail-value" style="color:var(--danger-color);">-${fmt(Math.round(p.baseSalary * p.taxRate))}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">Health Insurance (${Math.round(p.insuranceRate * 100)}%)</span>
                <span class="detail-value" style="color:var(--danger-color);">-${fmt(Math.round(p.baseSalary * p.insuranceRate))}</span>
            </div>
        </div>

        <div class="profile-section" style="border-top: 2px solid var(--border-color); padding-top: 16px; margin-top: 4px;">
            <div class="detail-row">
                <span class="detail-label" style="font-weight:700; font-size: 15px;">Net Pay</span>
                <span class="detail-value" style="font-weight:700; font-size: 18px; color:var(--success-color);">${fmt(p.netPay)}</span>
            </div>
        </div>
    `;

    payrollModal.classList.add('active');
}

function initPayrollModule() {
    // Close modal on overlay click
    if (payrollModal) {
        payrollModal.addEventListener('click', (e) => {
            if (e.target === payrollModal) closeAllModals();
        });
    }

    // Search
    if (payrollSearch) {
        payrollSearch.addEventListener('input', applyPayrollFilters);
    }

    // Status filter
    if (payrollStatusFilter) {
        payrollStatusFilter.addEventListener('change', applyPayrollFilters);
    }

    // Run Payroll button
    const runPayrollBtn = document.getElementById('run-payroll-btn');
    if (runPayrollBtn) {
        runPayrollBtn.addEventListener('click', () => {
            payrollData.forEach(p => { p.status = 'Paid'; });
            renderPayroll(payrollData);
            updatePayrollStats(payrollData);
            activities.unshift({
                type: 'system',
                user: 'Admin',
                action: 'Payroll processed for July 2026',
                time: 'Just now',
                icon: 'ph-currency-dollar',
                color: 'blue'
            });
            renderDashboard();
            runPayrollBtn.textContent = '✓ Payroll Processed';
            runPayrollBtn.disabled = true;
            runPayrollBtn.style.opacity = '0.7';
        });
    }

    // Download PDF (simulated)
    const dlBtn = document.getElementById('payslip-download-btn');
    if (dlBtn) {
        dlBtn.addEventListener('click', () => {
            dlBtn.innerHTML = '<i class="ph ph-check"></i> Downloaded!';
            setTimeout(() => { dlBtn.innerHTML = '<i class="ph ph-download-simple"></i> Download PDF'; }, 2000);
        });
    }
}

function applyPayrollFilters() {
    const query  = payrollSearch ? payrollSearch.value.toLowerCase() : '';
    const status = payrollStatusFilter ? payrollStatusFilter.value : 'all';

    const filtered = payrollData.filter(p => {
        const matchSearch = p.name.toLowerCase().includes(query) || p.department.toLowerCase().includes(query);
        const matchStatus = status === 'all' || p.status === status;
        return matchSearch && matchStatus;
    });

    renderPayroll(filtered);
    updatePayrollStats(filtered);
}
