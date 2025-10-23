document.addEventListener('DOMContentLoaded', () => {
    // Helper function for showing SweetAlerts
    const showAlert = (icon, title, text) => {
        Swal.fire({
            icon: icon,
            title: title,
            text: text,
        });
    };
    const fetchData = async (url, options) => {
        try {
            const response = await fetch(url, options);
            const data = await response.json(); // Always try to parse JSON
            
            if (!response.ok) {
                throw new Error(data.message || 'Network response was not ok');
            }
            return data;
        } catch (error) {
            console.error('Fetch error:', error);
            // Show the specific error message from the catch block
            showAlert('error', 'Error', error.message || 'An unexpected error occurred.');
            return null;
        }
    };

    // Registration Form
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const username = document.getElementById('username').value.trim();
            const firstname = document.getElementById('firstname').value.trim();
            const lastname = document.getElementById('lastname').value.trim();
            const password = document.getElementById('password').value;
            const confirm_password = document.getElementById('confirm_password').value;

            if (!username || !firstname || !lastname || !password || !confirm_password) {
                return showAlert('error', 'Oops...', 'All fields are required!');
            }
            if (password.length < 8) {
                return showAlert('error', 'Oops...', 'Password must be at least 8 characters long!');
            }
            if (password !== confirm_password) {
                return showAlert('error', 'Oops...', 'Passwords do not match!');
            }

            const data = { action: 'register', username, firstname, lastname, password };
            const result = await fetchData('api.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });

            if (result && result.status === 'success') {
                Swal.fire({
                    icon: 'success',
                    title: 'Success',
                    text: result.message,
                }).then(() => {
                    window.location.href = 'login.php';
                });
            } else if (result) {
                showAlert('error', 'Error', result.message);
            }
        });
    }

    // Login Form
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const username = document.getElementById('username').value.trim();
            const password = document.getElementById('password').value;

            if (!username || !password) {
                return showAlert('error', 'Oops...', 'Username and password are required!');
            }

            const data = { action: 'login', username, password };
            const result = await fetchData('api.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });

            if (result && result.status === 'success') {
                window.location.href = 'index.php';
            } else if (result) {
                showAlert('error', 'Error', result.message);
            }
        });
    }

    // All Users Page
    const usersTableBody = document.getElementById('usersTableBody');
    if (usersTableBody) {
        let allUsers = [];

        const renderUsers = (users) => {
            usersTableBody.innerHTML = '';
             if (!users || users.length === 0) {
                usersTableBody.innerHTML = '<tr><td colspan="5" class="text-center">No users found.</td></tr>';
                return;
            }
            users.forEach(user => {
                const row = `
                    <tr>
                        <td>${user.username}</td>
                        <td>${user.firstname}</td>
                        <td>${user.lastname}</td>
                        <td>${user.is_admin ? '<span class="badge bg-success">Yes</span>' : '<span class="badge bg-secondary">No</span>'}</td>
                        <td>${new Date(user.date_added).toLocaleString()}</td>
                    </tr>
                `;
                usersTableBody.insertAdjacentHTML('beforeend', row);
            });
        };

        const fetchAllUsers = async () => {
            const result = await fetchData('api.php?action=getAllUsers', { method: 'GET' });
            if (result && result.status === 'success') {
                allUsers = result.users;
                renderUsers(allUsers);
            }
        };

        // Initially fetch and render users when the page loads
        fetchAllUsers();

        // Search functionality
        const searchInput = document.getElementById('searchInput');
        searchInput.addEventListener('keyup', () => {
            const searchTerm = searchInput.value.toLowerCase();
            const filteredUsers = allUsers.filter(user =>
                user.username.toLowerCase().includes(searchTerm) ||
                user.firstname.toLowerCase().includes(searchTerm) ||
                user.lastname.toLowerCase().includes(searchTerm)
            );
            renderUsers(filteredUsers);
        });

        const addUserForm = document.getElementById('addUserForm');
        const addUserModalElement = document.getElementById('addUserModal');
        const addUserModal = new bootstrap.Modal(addUserModalElement);

        addUserForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            // Get values from the modal form
            const username = document.getElementById('add_username').value.trim();
            const firstname = document.getElementById('add_firstname').value.trim();
            const lastname = document.getElementById('add_lastname').value.trim();
            const password = document.getElementById('add_password').value;
            const confirm_password = document.getElementById('add_confirm_password').value;
            const is_admin = document.getElementById('add_is_admin').checked;

            // Client-side validation
            if (!username || !firstname || !lastname || !password || !confirm_password) {
                return showAlert('error', 'Oops...', 'All fields are required!');
            }
            if (password.length < 8) {
                return showAlert('error', 'Oops...', 'Password must be at least 8 characters long!');
            }
            if (password !== confirm_password) {
                return showAlert('error', 'Oops...', 'Passwords do not match!');
            }

            // Prepare data for the API call
            const data = { action: 'addUser', username, firstname, lastname, password, is_admin };

            // Send data to the API
            const result = await fetchData('api.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });

            // Handle the API response
            if (result && result.status === 'success') {
                addUserModal.hide();
                addUserForm.reset();  
                Swal.fire({
                    icon: 'success',
                    title: 'Success!',
                    text: result.message,
                });
                fetchAllUsers(); 
            } else if (result) {
                showAlert('error', 'Error', result.message);
            }
        });
    }
});