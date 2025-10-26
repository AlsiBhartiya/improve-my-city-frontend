document.addEventListener('DOMContentLoaded', () => {
    // --- DATA ---
    const centralDepts = ["Ministry of Finance", "Ministry of Defence", "Ministry of Home Affairs", "Ministry of Railways", "Ministry of Health", "Ministry of Education"];
    const states = ["Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal"];
    const commonDepts = ["Public Works Department", "Excise Department", "Health Department", "Education Department"];

    // --- DOM ELEMENTS ---
    const sections = document.querySelectorAll('main > section');
    const initialChoiceSection = document.getElementById('initial-choice-section');
    const selectionSection = document.getElementById('selection-section');
    const complaintFormSection = document.getElementById('complaint-form-section');
    const centralBtn = document.getElementById('central-btn');
    const stateBtn = document.getElementById('state-btn');
    const selectionList = document.getElementById('selection-list');
    const selectionTitle = document.getElementById('selection-title');
    const backToMainBtn = document.getElementById('back-to-main-btn');
    const backToSelectionBtn = document.getElementById('back-to-selection-btn');
    
    // Form elements
    const complaintForm = document.getElementById('complaint-form');
    const sendOtpBtn = document.getElementById('send-otp-btn');
    const otpInput = document.getElementById('otp-input');
    const submitGrievanceBtn = document.getElementById('submit-grievance-btn');

    // --- STATE MANAGEMENT ---
    let userFlow = [];

    // --- FUNCTIONS ---
    function showSection(sectionToShow) {
        sections.forEach(section => {
            section.id === sectionToShow.id ? section.classList.remove('hidden') : section.classList.add('hidden');
        });
    }

    function populateSelectionList(items, type) {
        selectionList.innerHTML = '';
        items.forEach(item => {
            const button = document.createElement('button');
            button.className = 'list-item-btn';
            button.textContent = item;
            button.dataset.type = type;
            button.dataset.value = item;
            selectionList.appendChild(button);
        });
    }

    // --- EVENT LISTENERS ---
    centralBtn.addEventListener('click', () => {
        selectionTitle.textContent = 'Select a Central Government Department';
        populateSelectionList(centralDepts, 'central-dept');
        showSection(selectionSection);
        userFlow = ['Central Government'];
    });

    stateBtn.addEventListener('click', () => {
        selectionTitle.textContent = 'Select a State / Union Territory';
        populateSelectionList(states, 'state');
        showSection(selectionSection);
        userFlow = ['State Government'];
    });

    selectionList.addEventListener('click', (event) => {
        if (event.target.tagName !== 'BUTTON') return;
        const type = event.target.dataset.type;
        const value = event.target.dataset.value;

        if (type === 'state') {
            userFlow.push(value);
            selectionTitle.textContent = `Select a Department in ${value}`;
            populateSelectionList(commonDepts, 'state-dept');
        } else {
            userFlow.push(value);
            showSection(complaintFormSection);
        }
    });

    backToMainBtn.addEventListener('click', () => {
        showSection(initialChoiceSection);
        userFlow = [];
    });

    backToSelectionBtn.addEventListener('click', () => {
        userFlow.pop();
        if (userFlow[0] === 'State Government' && userFlow.length === 1) {
            selectionTitle.textContent = 'Select a State / Union Territory';
            populateSelectionList(states, 'state');
            showSection(selectionSection);
        } else {
            showSection(initialChoiceSection);
            userFlow = [];
        }
    });

    // --- FORM LOGIC ---
    sendOtpBtn.addEventListener('click', () => {
        // In a real app, this would send an SMS. Here we just simulate it.
        alert("An OTP has been sent to your mobile number (simulated).");
        otpInput.classList.remove('hidden');
        submitGrievanceBtn.classList.remove('hidden');
    });

    complaintForm.addEventListener('submit', async (e) => {
        e.preventDefault(); // Prevents the page from reloading on submit

        const formData = {
            userName: document.getElementById('user-name').value,
            userPhone: document.getElementById('user-phone').value,
            userEmail: document.getElementById('user-email').value,
            userAddress: document.getElementById('user-address').value,
            description: document.getElementById('description').value,
            category: userFlow[0],
            department: userFlow.slice(1).join(' - ') // e.g., "Maharashtra - Public Works Department"
        };
        
        try {
            const response = await fetch('http://127.0.0.1:5000/api/complaints', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

            const result = await response.json();
            
            alert(`Success! Your grievance has been submitted.\nYour Grievance ID is: ${result.grievanceId}`);
            
            // Reset form and go back to the main screen
            complaintForm.reset();
            showSection(initialChoiceSection);

        } catch (error) {
            console.error("Submission Error:", error);
            alert("There was an error submitting your grievance. Please try again.");
        }
    });

    // --- INITIALIZATION ---
    showSection(initialChoiceSection);
});

// --- TRACKING LOGIC ---
    const trackForm = document.getElementById('track-form');
    const grievanceIdInput = document.getElementById('grievance-id-input');
    const trackingResultDiv = document.getElementById('tracking-result');

    trackForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const grievanceId = grievanceIdInput.value;
        if (!grievanceId) return;

        try {
            const response = await fetch(`http://127.0.0.1:5000/api/complaints/track/${grievanceId}`);
            const result = await response.json();

            if (response.ok) {
                trackingResultDiv.innerHTML = `
                    <p><strong>Status for ID ${result.grievanceId}:</strong></p>
                    <p>
                        <strong>Department:</strong> ${result.department}<br>
                        <strong>Status:</strong> <span style="font-weight: bold; color: #ff8c00;">${result.status}</span>
                    </p>
                `;
            } else {
                trackingResultDiv.innerHTML = `<p style="color: red;">Error: ${result.error}</p>`;
            }
        } catch (error) {
            console.error("Tracking Error:", error);
            trackingResultDiv.innerHTML = `<p style="color: red;">Could not connect to the server to track status.</p>`;
        }
    });