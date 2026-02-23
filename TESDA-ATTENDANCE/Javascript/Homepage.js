// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log('Homepage.js loaded - DOM ready');
    
    // Check if user is logged in
    checkLoginStatus();
    
    // Load dashboard data
    loadDashboardData();
    
    // Initialize language toggle
    initLanguageToggle();
    
    // Start live time update
    startLiveTime();
    
    // Add click handlers to sidebar items
    addSidebarClickHandlers();
});

// ==================== LOGIN CHECK ====================
function checkLoginStatus() {
    // Get username from URL
    const urlParams = new URLSearchParams(window.location.search);
    const username = urlParams.get('username');
    
    if (!username) {
        console.log('No username in URL, checking session...');
        // Check session via AJAX
        fetch('/TESDA-ATTENDANCE/php/check_session.php')
            .then(response => response.json())
            .then(data => {
                if (!data.logged_in) {
                    console.log('Not logged in, redirecting...');
                    window.location.href = '/TESDA-ATTENDANCE/html/IDLE_home.html';
                } else {
                    updateUsernameDisplays(data.full_name);
                }
            })
            .catch(error => {
                console.error('Session check failed:', error);
                // Fallback to login page
                window.location.href = '/TESDA-ATTENDANCE/html/IDLE_home.html';
            });
    } else {
        updateUsernameDisplays(username);
    }
}

// ==================== NAVIGATION ====================
function navigateTo(page) {
    console.log(`Navigating to: ${page}`);
    
    // Update active state in sidebar
    document.querySelectorAll('.sidebar li').forEach(item => {
        item.classList.remove('active');
    });
    
    document.querySelectorAll(`[data-page="${page}"]`).forEach(item => {
        item.classList.add('active');
    });
    
    // Handle different pages
    switch(page) {
        case 'home':
            loadDashboardData();
            break;
        case 'profile':
            alert('Profile page will be loaded here');
            break;
        case 'attendance':
            alert('Attendance page will be loaded here');
            break;
        case 'timelogs':
            alert('Time Logs page will be loaded here');
            break;
        case 'activities':
            alert('OJT Activities page will be loaded here');
            break;
        case 'reports':
            alert('Reports page will be loaded here');
            break;
        case 'logout':
            logout();
            break;
    }
}

function addSidebarClickHandlers() {
    document.querySelectorAll('.sidebar li').forEach(item => {
        item.addEventListener('click', function() {
            const page = this.getAttribute('data-page');
            navigateTo(page);
        });
    });
}

// ==================== DASHBOARD DATA ====================
async function loadDashboardData() {
    showLoading();
    
    // Add timeout to detect hanging requests
    const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Request timeout')), 5000);
    });
    
    try {
        // Use absolute path from root
        const fetchPromise = fetch('/TESDA-ATTENDANCE/php/get_dashboard_data.php');
        const response = await Promise.race([fetchPromise, timeoutPromise]);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        console.log('Dashboard data received:', data);
        
        if (data.success) {
            updateDashboardUI(data);
        } else {
            console.error('Failed to load dashboard data:', data.message);
            showError('Failed to load dashboard data: ' + data.message);
            
            if (data.message === 'Not logged in') {
                window.location.href = '/TESDA-ATTENDANCE/html/IDLE_home.html';
            }
        }
    } catch (error) {
        console.error('Error loading dashboard data:', error);
        showError('Error loading data: ' + error.message);
    } finally {
        hideLoading();
    }
}

function updateDashboardUI(data) {
    // Update username everywhere
    const fullName = data.user.full_name || 'User';
    updateUsernameDisplays(fullName);
    
    // Update summary cards
    document.getElementById('required-hours').innerHTML = `${data.summary.required} <small>hrs</small>`;
    document.getElementById('completed-hours').innerHTML = `${data.summary.completed} <small>hrs</small>`;
    document.getElementById('remaining-hours').innerHTML = `${data.summary.remaining} <small>hrs</small>`;
    
    // Update quick actions
    updateQuickActions(data.quick_actions);
    
    // Update recent records
    updateRecentRecords(data.recent_records);
}

function updateUsernameDisplays(username) {
    const elements = {
        'username-display': username,
        'sidebar-username': username,
        'dashboard-title': `${username}, Dashboard`
    };
    
    for (const [id, value] of Object.entries(elements)) {
        const element = document.getElementById(id);
        if (element) {
            if (id === 'dashboard-title') {
                element.innerHTML = value;
            } else {
                element.textContent = value;
            }
        }
    }
}

function updateQuickActions(actions) {
    const container = document.getElementById('quick-actions');
    if (!container) return;
    
    container.innerHTML = '';
    
    actions.forEach(action => {
        const label = document.createElement('label');
        label.className = 'checkbox-item';
        
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = action.is_completed == 1;
        checkbox.setAttribute('data-action-id', action.id);
        
        checkbox.addEventListener('change', function() {
            updateQuickActionStatus(action.id, this.checked);
        });
        
        label.appendChild(checkbox);
        label.appendChild(document.createTextNode(' ' + action.action_name));
        container.appendChild(label);
    });
}

function updateRecentRecords(records) {
    const tbody = document.getElementById('recent-records');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    records.forEach(record => {
        const row = document.createElement('tr');
        
        // Date cell
        const dateCell = document.createElement('td');
        dateCell.textContent = record.date;
        row.appendChild(dateCell);
        
        // Record type cell
        const typeCell = document.createElement('td');
        typeCell.textContent = record.record_type;
        row.appendChild(typeCell);
        
        // Status cell with badge
        const statusCell = document.createElement('td');
        const badge = document.createElement('span');
        badge.className = 'status-badge';
        
        // Add appropriate class based on status
        if (record.status.toLowerCase().includes('present')) {
            badge.classList.add('status-present');
        } else if (record.status.toLowerCase().includes('hrs')) {
            badge.classList.add('status-hours');
        } else if (record.status.toLowerCase().includes('pending')) {
            badge.classList.add('status-pending');
        }
        
        badge.textContent = record.status;
        statusCell.appendChild(badge);
        row.appendChild(statusCell);
        
        tbody.appendChild(row);
    });
}

async function updateQuickActionStatus(actionId, isChecked) {
    try {
        const formData = new FormData();
        formData.append('action_id', actionId);
        formData.append('is_completed', isChecked ? 1 : 0);
        
        const response = await fetch('/TESDA-ATTENDANCE/php/update_quick_action.php', {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        if (!data.success) {
            console.error('Failed to update quick action:', data.message);
        } else {
            console.log('Quick action updated successfully');
        }
    } catch (error) {
        console.error('Error updating quick action:', error);
    }
}

// ==================== LANGUAGE TOGGLE ====================
function initLanguageToggle() {
    const langItems = document.querySelectorAll('.lang-item');
    
    // Load saved preference
    const savedLang = localStorage.getItem('preferred_language') || 'ENG';
    langItems.forEach(item => {
        if (item.textContent === savedLang) {
            item.classList.add('active');
        }
    });
    
    // Add click handlers
    langItems.forEach(item => {
        item.addEventListener('click', function() {
            langItems.forEach(l => l.classList.remove('active'));
            this.classList.add('active');
            localStorage.setItem('preferred_language', this.textContent);
            console.log('Language changed to:', this.textContent);
        });
    });
}

// ==================== LIVE TIME ====================
function startLiveTime() {
    function update() {
        const now = new Date();
        
        // Update time
        const timeElement = document.getElementById('live-time');
        if (timeElement) {
            let hours = now.getHours();
            const minutes = now.getMinutes().toString().padStart(2, '0');
            const ampm = hours >= 12 ? 'pm' : 'am';
            hours = hours % 12 || 12;
            timeElement.textContent = `${hours}:${minutes} ${ampm}`;
        }
        
        // Update date
        const dateElement = document.getElementById('live-date');
        if (dateElement) {
            const day = now.getDate().toString().padStart(2, '0');
            const month = (now.getMonth() + 1).toString().padStart(2, '0');
            const year = now.getFullYear();
            dateElement.textContent = `${day}/${month}/${year}`;
        }
    }
    
    update();
    setInterval(update, 1000);
}

// ==================== LOGOUT ====================
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        window.location.href = '/TESDA-ATTENDANCE/php/logout.php';
    }
}

// ==================== LOADING INDICATOR ====================
function showLoading() {
    if (!document.getElementById('loading-overlay')) {
        const overlay = document.createElement('div');
        overlay.id = 'loading-overlay';
        overlay.innerHTML = '<div class="spinner"></div><p>Loading dashboard...</p>';
        overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(255, 255, 255, 0.9);
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            z-index: 9999;
        `;
        document.body.appendChild(overlay);
    }
}

function hideLoading() {
    const overlay = document.getElementById('loading-overlay');
    if (overlay) {
        overlay.remove();
    }
}

// ==================== ERROR HANDLING ====================
function showError(message) {
    const recordsBody = document.getElementById('recent-records');
    if (recordsBody) {
        recordsBody.innerHTML = `
            <tr>
                <td colspan="3" style="text-align: center; color: #b34141; padding: 20px;">
                    <i class="fas fa-exclamation-circle"></i> ${message}
                </td>
            </tr>
        `;
    }
    console.error(message);
}