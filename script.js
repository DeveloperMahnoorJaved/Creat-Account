   // State management
        const state = {
            currentStep: 1,
            totalSteps: 3,
            formData: {
                fullName: '',
                email: '',
                phone: '',
                username: '',
                password: '',
                confirmPassword: ''
            }
        };

        // DOM elements
        const form = document.getElementById('wizardForm');
        const prevBtn = document.getElementById('prevBtn');
        const nextBtn = document.getElementById('nextBtn');
        const submitBtn = document.getElementById('submitBtn');
        const progressFill = document.getElementById('progressFill');
        const successMessage = document.getElementById('successMessage');
        const restartBtn = document.getElementById('restartBtn');

        // Initialize
        function init() {
            updateUI();
            attachEventListeners();
            loadFormData();
        }

        // Event listeners
        function attachEventListeners() {
            prevBtn.addEventListener('click', previousStep);
            nextBtn.addEventListener('click', nextStep);
            submitBtn.addEventListener('click', handleSubmit);
            restartBtn.addEventListener('click', restart);

            // Real-time validation
            const inputs = form.querySelectorAll('input');
            inputs.forEach(input => {
                input.addEventListener('input', handleInput);
                input.addEventListener('blur', () => validateField(input));
            });

            // Password strength
            document.getElementById('password').addEventListener('input', updatePasswordStrength);

            // Keyboard navigation
            document.addEventListener('keydown', handleKeyPress);
        }

        function handleKeyPress(e) {
            if (e.key === 'Enter' && e.target.tagName === 'INPUT') {
                e.preventDefault();
                if (state.currentStep < state.totalSteps) {
                    nextStep();
                } else {
                    handleSubmit(e);
                }
            }
        }

        function handleInput(e) {
            const { name, value } = e.target;
            state.formData[name] = value;
            
            // Clear error on input
            const errorEl = document.getElementById(`${name}Error`);
            if (errorEl && errorEl.classList.contains('show')) {
                clearFieldError(e.target);
            }

            updateNextButton();
        }

        // Navigation
        function nextStep() {
            if (!validateCurrentStep()) return;
            
            if (state.currentStep < state.totalSteps) {
                state.currentStep++;
                updateUI();
            }
        }

        function previousStep() {
            if (state.currentStep > 1) {
                state.currentStep--;
                updateUI();
            }
        }

        // Update UI
        function updateUI() {
            // Update steps visibility
            document.querySelectorAll('.form-step').forEach((step, index) => {
                step.classList.toggle('active', index + 1 === state.currentStep);
            });

            // Update progress indicators
            document.querySelectorAll('.progress-step').forEach((step, index) => {
                const stepNum = index + 1;
                step.classList.toggle('active', stepNum === state.currentStep);
                step.classList.toggle('completed', stepNum < state.currentStep);
            });

            // Update progress bar
            const progress = ((state.currentStep - 1) / (state.totalSteps - 1)) * 100;
            progressFill.style.width = `${progress}%`;

            // Update buttons
            prevBtn.disabled = state.currentStep === 1;
            
            if (state.currentStep === state.totalSteps) {
                nextBtn.style.display = 'none';
                submitBtn.style.display = 'block';
                updateReviewSection();
            } else {
                nextBtn.style.display = 'block';
                submitBtn.style.display = 'none';
            }

            updateNextButton();
        }

        function updateNextButton() {
            const isValid = validateCurrentStep(false);
            nextBtn.disabled = !isValid;
            submitBtn.disabled = !isValid;
        }

        // Validation
        function validateCurrentStep(showErrors = true) {
            const currentStepEl = document.querySelector(`.form-step[data-step="${state.currentStep}"]`);
            const inputs = currentStepEl.querySelectorAll('input');
            let isValid = true;

            inputs.forEach(input => {
                if (!validateField(input, showErrors)) {
                    isValid = false;
                }
            });

            return isValid;
        }

        function validateField(input, showError = true) {
            const { name, value } = input;
            const errorEl = document.getElementById(`${name}Error`);
            let isValid = true;
            let errorMsg = '';

            switch (name) {
                case 'fullName':
                    isValid = value.trim().length >= 2;
                    errorMsg = 'Please enter your full name';
                    break;
                case 'email':
                    isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
                    errorMsg = 'Please enter a valid email address';
                    break;
                case 'phone':
                    isValid = /^[\d\s\-\+\(\)]{10,}$/.test(value);
                    errorMsg = 'Please enter a valid phone number';
                    break;
                case 'username':
                    isValid = value.trim().length >= 3;
                    errorMsg = 'Username must be at least 3 characters';
                    break;
                case 'password':
                    isValid = value.length >= 8;
                    errorMsg = 'Password must be at least 8 characters';
                    break;
                case 'confirmPassword':
                    isValid = value === state.formData.password;
                    errorMsg = 'Passwords do not match';
                    break;
            }

            if (showError) {
                if (!isValid) {
                    input.classList.add('error');
                    if (errorEl) {
                        errorEl.textContent = errorMsg;
                        errorEl.classList.add('show');
                    }
                } else {
                    clearFieldError(input);
                }
            }

            return isValid;
        }

        function clearFieldError(input) {
            input.classList.remove('error');
            const errorEl = document.getElementById(`${input.name}Error`);
            if (errorEl) {
                errorEl.classList.remove('show');
            }
        }

        // Password strength indicator
        function updatePasswordStrength() {
            const password = document.getElementById('password').value;
            const strengthEl = document.getElementById('passwordStrength');
            const fillEl = document.getElementById('strengthFill');
            const textEl = document.getElementById('strengthText');

            if (password.length === 0) {
                strengthEl.classList.remove('show');
                return;
            }

            strengthEl.classList.add('show');

            let strength = 0;
            if (password.length >= 8) strength++;
            if (password.match(/[a-z]/) && password.match(/[A-Z]/)) strength++;
            if (password.match(/\d/)) strength++;
            if (password.match(/[^a-zA-Z\d]/)) strength++;

            fillEl.className = 'strength-fill';
            if (strength <= 1) {
                fillEl.classList.add('weak');
                textEl.textContent = 'Weak password';
            } else if (strength <= 2) {
                fillEl.classList.add('medium');
                textEl.textContent = 'Medium strength';
            } else {
                fillEl.classList.add('strong');
                textEl.textContent = 'Strong password';
            }
        }

        // Review section
        function updateReviewSection() {
            document.getElementById('reviewFullName').textContent = state.formData.fullName;
            document.getElementById('reviewEmail').textContent = state.formData.email;
            document.getElementById('reviewPhone').textContent = state.formData.phone;
            document.getElementById('reviewUsername').textContent = state.formData.username;
        }

        // Form submission
        function handleSubmit(e) {
            e.preventDefault();
            
            if (!validateCurrentStep()) return;

            submitBtn.classList.add('loading');
            submitBtn.disabled = true;

            // Simulate API call
            setTimeout(() => {
                submitBtn.classList.remove('loading');
                form.style.display = 'none';
                document.querySelector('.form-navigation').style.display = 'none';
                successMessage.classList.add('show');
            }, 1500);
        }

        // Restart
        function restart() {
            state.currentStep = 1;
            state.formData = {
                fullName: '',
                email: '',
                phone: '',
                username: '',
                password: '',
                confirmPassword: ''
            };

            form.reset();
            form.style.display = 'block';
            document.querySelector('.form-navigation').style.display = 'flex';
            successMessage.classList.remove('show');
            
            document.querySelectorAll('.error').forEach(el => el.classList.remove('error'));
            document.querySelectorAll('.error-message.show').forEach(el => el.classList.remove('show'));
            document.getElementById('passwordStrength').classList.remove('show');

            updateUI();
        }

        // Load form data on input change
        function loadFormData() {
            Object.keys(state.formData).forEach(key => {
                const input = document.getElementById(key);
                if (input) {
                    input.value = state.formData[key];
                }
            });
        }

        // Initialize app
        init();