document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('registration-form');
    const nameInput = document.getElementById('student-name');
    const emailInput = document.getElementById('student-email');
    const courseSelect = document.getElementById('course-selection');
    const recordsContainer = document.getElementById('records-container');
    const emptyState = document.getElementById('empty-state');
    const messageDiv = document.getElementById('form-message');

    // Load existing records from local storage
    let registrations = JSON.parse(localStorage.getItem('courseRegistrations')) || [];

    // Initialize UI
    renderList();

    // Form Submit Handler
    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const name = nameInput.value.trim();
        const email = emailInput.value.trim();
        const course = courseSelect.value;

        if (!validateForm(name, email, course)) {
            return;
        }

        const newRegistration = {
            id: Date.now().toString(),
            name: name,
            email: email,
            course: course,
            date: new Date().toISOString()
        };

        // Add to array and save
        registrations.push(newRegistration);
        saveRegistrations();

        // Show success message
        showMessage('Successfully registered!', 'success');

        // Reset form
        form.reset();

        // Update UI
        renderList(true); // true indicates a new row was just added
    });

    function validateForm(name, email, course) {
        if (!name || !email || !course) {
            showMessage('Please fill in all fields.', 'error');
            return false;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            showMessage('Please enter a valid email address.', 'error');
            return false;
        }

        return true;
    }

    function showMessage(text, type) {
        messageDiv.textContent = text;
        messageDiv.className = `message ${type}`;
        
        // Hide message after 3 seconds
        setTimeout(() => {
            messageDiv.classList.add('hidden');
        }, 3000);
    }

    function saveRegistrations() {
        localStorage.setItem('courseRegistrations', JSON.stringify(registrations));
    }

    function renderList(isNew = false) {
        recordsContainer.innerHTML = '';

        if (registrations.length === 0) {
            emptyState.classList.remove('hidden');
            recordsContainer.style.display = 'none';
        } else {
            emptyState.classList.add('hidden');
            recordsContainer.style.display = 'flex';

            registrations.forEach((reg, index) => {
                const item = document.createElement('div');
                item.className = 'record-item';
                
                // Add animation class if it's the newest item
                if (isNew && index === registrations.length - 1) {
                    item.classList.add('new-item');
                }

                item.innerHTML = `
                    <div class="record-info">
                        <h3>${escapeHTML(reg.name)}</h3>
                        <p>${escapeHTML(reg.email)}</p>
                        <div class="record-course">${escapeHTML(reg.course)}</div>
                    </div>
                    <button class="delete-btn" data-id="${reg.id}" aria-label="Delete record">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <line x1="18" y1="6" x2="6" y2="18"></line>
                            <line x1="6" y1="6" x2="18" y2="18"></line>
                        </svg>
                    </button>
                `;

                // Add delete event listener
                const deleteBtn = item.querySelector('.delete-btn');
                deleteBtn.addEventListener('click', () => {
                    deleteRegistration(reg.id);
                });

                recordsContainer.appendChild(item);
            });
        }
    }

    function deleteRegistration(id) {
        registrations = registrations.filter(reg => reg.id !== id);
        saveRegistrations();
        renderList();
    }

    // Helper to prevent XSS
    function escapeHTML(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }
});
