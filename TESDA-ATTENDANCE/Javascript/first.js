// Idle timeout variables
let idleTimer;
const idleTimeLimit = 30000; // 30 seconds

// Function to reset idle timer
function resetIdleTimer() {
    if (idleTimer) {
        clearTimeout(idleTimer);
    }
    
    idleTimer = setTimeout(function() {
        if (!document.getElementById('idleScreen').classList.contains('hidden')) {
            return;
        }
        
        document.getElementById('loginScreen').classList.add('hidden');
        document.getElementById('idleScreen').classList.remove('hidden');
        
        // Reset to login view
        document.querySelector('.login-view').classList.remove('hidden');
        document.querySelector('.register-view').classList.add('hidden');
        
        console.log('Returned to idle screen due to inactivity');
    }, idleTimeLimit);
}

// Track user activity
function trackUserActivity() {
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'];
    
    events.forEach(event => {
        document.addEventListener(event, resetIdleTimer);
    });
}

// Load dropdown data from database
async function loadDropdownData() {
    console.log('Loading dropdown data...');
    
    try {
        // Load advisors
        const advisorsRes = await fetch('../php/get_advisors.php');
        const advisorsData = await advisorsRes.json();
        console.log('Advisors:', advisorsData);
        
        if (advisorsData.success && advisorsData.data) {
            const advisorSelect = document.querySelector('select[name="advisor"]');
            advisorSelect.innerHTML = '<option value="" disabled selected>Select Advisor</option>';
            advisorsData.data.forEach(advisor => {
                const option = document.createElement('option');
                option.value = advisor.full_name;
                option.textContent = advisor.title ? advisor.title + ' ' + advisor.full_name : advisor.full_name;
                advisorSelect.appendChild(option);
            });
        }
        
        // Load positions
        const positionsRes = await fetch('../php/get_positions.php');
        const positionsData = await positionsRes.json();
        console.log('Positions:', positionsData);
        
        if (positionsData.success && positionsData.data) {
            const positionSelect = document.querySelector('select[name="position"]');
            positionSelect.innerHTML = '<option value="" disabled selected>Select Position</option>';
            positionsData.data.forEach(position => {
                const option = document.createElement('option');
                option.value = position.position_name;
                option.textContent = position.position_name;
                positionSelect.appendChild(option);
            });
        }
        
        // Load schools
        const schoolsRes = await fetch('../php/get_schools.php');
        const schoolsData = await schoolsRes.json();
        console.log('Schools:', schoolsData);
        
        if (schoolsData.success && schoolsData.data) {
            const schoolSelect = document.querySelector('select[name="school"]');
            schoolSelect.innerHTML = '<option value="" disabled selected>Select School</option>';
            schoolsData.data.forEach(school => {
                const option = document.createElement('option');
                option.value = school.school_name;
                option.textContent = school.abbreviation ? school.school_name + ' (' + school.abbreviation + ')' : school.school_name;
                schoolSelect.appendChild(option);
            });
        }
        
    } catch (error) {
        console.error('Error loading dropdown data:', error);
        // Fallback to hardcoded options if database fails
        loadFallbackData();
    }
}

// Fallback data in case database fails
function loadFallbackData() {
    console.log('Loading fallback data...');
    
    // Advisors fallback
    const advisorSelect = document.querySelector('select[name="advisor"]');
    advisorSelect.innerHTML = '<option value="" disabled selected>Select Advisor</option>';
    const advisors = ['Sir JM L Dominguiano', 'Sir Carlo M Bautista', 'Sir James Lorenz Feraer Lesanque'];
    advisors.forEach(advisor => {
        const option = document.createElement('option');
        option.value = advisor;
        option.textContent = advisor;
        advisorSelect.appendChild(option);
    });
    
    // Positions fallback
    const positionSelect = document.querySelector('select[name="position"]');
    positionSelect.innerHTML = '<option value="" disabled selected>Select Position</option>';
    const positions = ['Graphic Designer', 'Developer', 'Analyst'];
    positions.forEach(position => {
        const option = document.createElement('option');
        option.value = position;
        option.textContent = position;
        positionSelect.appendChild(option);
    });
    
    // Schools fallback
    const schoolSelect = document.querySelector('select[name="school"]');
    schoolSelect.innerHTML = '<option value="" disabled selected>Select School</option>';
    const schools = ['Kolehiyo ng Lungsod ng Dasmarinas', 'NCST', 'De La Salle University - Dasmarinas'];
    schools.forEach(school => {
        const option = document.createElement('option');
        option.value = school;
        option.textContent = school;
        schoolSelect.appendChild(option);
    });
}

// Make sure DOM is loaded before running
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded, initializing...');
    
    // Load dropdown data
    loadDropdownData();
    
    // Initialize idle tracking
    trackUserActivity();
    resetIdleTimer();
    
    // Idle screen click handler
    const idleScreen = document.getElementById('idleScreen');
    if (idleScreen) {
        idleScreen.addEventListener('click', function() {
            this.classList.add('hidden');
            document.getElementById('loginScreen').classList.remove('hidden');
            
            // Reload dropdown data when showing login screen
            loadDropdownData();
            
            resetIdleTimer();
        });
    }
    
    // Register trigger
    const registerTrigger = document.querySelector('.register-trigger');
    if (registerTrigger) {
        registerTrigger.addEventListener('click', function(e) {
            e.preventDefault();
            document.querySelector('.login-view').classList.add('hidden');
            document.querySelector('.register-view').classList.remove('hidden');
            
            // Reload dropdown data when switching to register
            loadDropdownData();
            
            resetIdleTimer();
        });
    }
    
    // Login trigger (back arrow)
    const loginTrigger = document.querySelector('.login-trigger');
    if (loginTrigger) {
        loginTrigger.addEventListener('click', function(e) {
            e.preventDefault();
            document.querySelector('.register-view').classList.add('hidden');
            document.querySelector('.login-view').classList.remove('hidden');
            
            resetIdleTimer();
        });
    }
    
    // Login form submit - UPDATED TO USE EMAIL
    const loginForm = document.querySelector('.login-view form');
    if (loginForm) {
        loginForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            // Get email input (changed from text to email)
            const email = this.querySelector('input[type="email"]').value;
            const password = this.querySelector('input[type="password"]').value;
            
            // Validate
            if (!email || !password) {
                alert('Please enter both email and password');
                return;
            }
            
            const submitBtn = this.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = 'Logging in...';
            submitBtn.disabled = true;
            
            try {
                const formData = new URLSearchParams();
                formData.append('email', email); // Changed from username to email
                formData.append('password', password);
                
                console.log('Sending login request with email:', email);
                
                const response = await fetch('../php/login.php', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/x-www-form-urlencoded',
                    },
                    body: formData
                });
                
                const data = await response.json();
                console.log('Login response:', data);
                
                if (data.success) {
                    if (idleTimer) {
                        clearTimeout(idleTimer);
                    }
                    window.location.href = data.redirect;
                } else {
                    alert('Error: ' + data.message);
                    resetIdleTimer();
                }
            } catch (error) {
                console.error('Login fetch error:', error);
                alert('Connection error: ' + error.message + '\nPlease check if XAMPP is running and try again.');
                resetIdleTimer();
            } finally {
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            }
        });
    }
    
    // Register form submit - UPDATED WITH BETTER ERROR HANDLING
    // Register form submit - UPDATED WITH BETTER ERROR HANDLING
const registerForm = document.querySelector('.register-view form');
if (registerForm) {
    registerForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const full_name = this.querySelector('input[placeholder="Full Name"]').value;
        // Create a cleaner username from full name
        const username = full_name.toLowerCase()
            .replace(/\s+/g, '_')           
            .replace(/[^a-z0-9_]/g, '')     
            .substring(0, 20) + '_' + Math.floor(Math.random() * 1000);
        
        const advisor = this.querySelector('select[name="advisor"]').value;
        const position = this.querySelector('select[name="position"]').value;
        const school = this.querySelector('select[name="school"]').value;
        const email = this.querySelector('input[type="email"]').value;
        const password = this.querySelectorAll('input[type="password"]')[0].value;
        
        // Validate
        if (!full_name || !advisor || !position || !school || !email || !password) {
            alert('Please fill in all fields');
            return;
        }
        
        const submitBtn = this.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Registering...';
        submitBtn.disabled = true;
        
        try {
            // Create FormData object instead of URLSearchParams
            const formData = new FormData();
            formData.append('full_name', full_name);
            formData.append('username', username);
            formData.append('advisor', advisor);
            formData.append('position', position);
            formData.append('school', school);
            formData.append('email', email);
            formData.append('password', password);
            
            console.log('Sending registration data...');
            
            // Log the data being sent
            for (let pair of formData.entries()) {
                console.log(pair[0] + ': ' + pair[1]);
            }
            
            const response = await fetch('../php/register.php', {
                method: 'POST',
                body: formData  // Use FormData instead of URLSearchParams
            });
            
            console.log('Response status:', response.status);
            console.log('Response status text:', response.statusText);
            
            // Check if response is OK
            if (!response.ok) {
                const text = await response.text();
                console.error('Error response text:', text);
                throw new Error(`HTTP error! status: ${response.status}, message: ${text}`);
            }
            
            const data = await response.json();
            console.log('Register response:', data);
            
            if (data.success) {
                alert('Registration successful! Please login with your email.');
                
                // Switch to login view
                document.querySelector('.register-view').classList.add('hidden');
                document.querySelector('.login-view').classList.remove('hidden');
                this.reset();
                
                // Pre-fill email in login form
                document.querySelector('.login-view input[type="email"]').value = email;
                
                resetIdleTimer();
            } else {
                alert('Registration failed: ' + (data.message || 'Unknown error'));
            }
        } catch (error) {
            console.error('Registration error:', error);
            alert('Connection error: ' + error.message + '\n\nPlease check:\n1. XAMPP is running (Apache and MySQL)\n2. File paths are correct\n3. PHP error logs');
        } finally {
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
            resetIdleTimer();
        }
    });
}
});

// Add this to help with debugging
window.addEventListener('error', function(e) {
    console.error('Global error:', e.error || e.message);
});