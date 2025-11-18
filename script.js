// Enhanced PKO Bounty Calculator with improved UX

class PKOCalculator {
    constructor() {
        this.lang = localStorage.getItem('pko_lang') || 'zh';
        this.initializeElements();
        this.attachEventListeners();
        this.applyTranslations();
        this.calculateBounty(); // Initial calculation
    }

    initializeElements() {
        // Input elements
        this.startingStackInput = document.getElementById('startingStack');
        this.startingBountyInput = document.getElementById('startingBounty');
        this.currentBBInput = document.getElementById('currentBB');
        this.opponentBountyInput = document.getElementById('opponentBounty');
        this.potBBInput = document.getElementById('potBB');
        this.callBBInput = document.getElementById('callBB');

        // Output elements
        this.bountyValueElement = document.getElementById('bountyValueBB');
        this.formulaTextElement = document.getElementById('formulaText');
        this.equityResultElement = document.getElementById('equityResultValue');
        this.equityFormulaTextElement = document.getElementById('equityFormulaText');

        // Validation state
        this.isValid = true;
        this.previousValue = null;
    }

    attachEventListeners() {
        // Add input event listeners with debouncing
        const inputs = [
            this.startingStackInput,
            this.startingBountyInput,
            this.currentBBInput,
            this.opponentBountyInput,
            this.potBBInput,
            this.callBBInput
        ];

        inputs.forEach(input => {
            input.addEventListener('input', (e) => {
                this.handleInputChange(e);
            });

            input.addEventListener('focus', (e) => {
                this.handleInputFocus(e);
            });

            input.addEventListener('blur', (e) => {
                this.handleInputBlur(e);
            });
        });

        // Add keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'Enter') {
                this.calculateBounty();
            }
        });

        // Language switch
        const zhBtn = document.getElementById('langZh');
        const enBtn = document.getElementById('langEn');
        zhBtn?.addEventListener('click', () => this.setLanguage('zh'));
        enBtn?.addEventListener('click', () => this.setLanguage('en'));
    }

    handleInputChange(event) {
        const input = event.target;
        const value = parseFloat(input.value);

        // Real-time validation
        this.validateInput(input, value);

        // Debounced calculation
        clearTimeout(this.calculationTimeout);
        this.calculationTimeout = setTimeout(() => {
            this.calculateBounty();
        }, 300);
    }

    handleInputFocus(event) {
        event.target.parentElement.classList.add('focused');
    }

    handleInputBlur(event) {
        event.target.parentElement.classList.remove('focused');
    }

    validateInput(input, value) {
        const inputWrapper = input.parentElement;
        const isEmpty = input.value.trim() === '';
        const isNegative = !isNaN(value) && value < 0;
        const isZero = !isNaN(value) && value === 0;

        // Remove previous validation classes
        inputWrapper.classList.remove('error', 'success');

        if (isEmpty) {
            this.showError(input, 'Please enter a value');
            return false;
        }

        if (isNaN(value)) {
            this.showError(input, 'Please enter a valid number');
            return false;
        }

        if (isNegative) {
            this.showError(input, 'Value cannot be negative');
            return false;
        }

        if (isZero && input !== this.opponentBountyInput) {
            this.showError(input, 'Value must be greater than 0');
            return false;
        }

        this.showSuccess(input);
        return true;
    }

    showError(input, message) {
        const inputWrapper = input.parentElement;
        inputWrapper.classList.add('error');
        
        // Remove existing error message
        const existingError = inputWrapper.querySelector('.error-message');
        if (existingError) {
            existingError.remove();
        }

        // Add error message
        const errorElement = document.createElement('div');
        errorElement.className = 'error-message';
        errorElement.textContent = message;
        errorElement.style.cssText = `
            position: absolute;
            top: 100%;
            left: 0;
            right: 0;
            margin-top: 4px;
            font-size: 12px;
            color: #e53e3e;
            font-weight: 500;
        `;
        inputWrapper.appendChild(errorElement);

        this.isValid = false;
    }

    showSuccess(input) {
        const inputWrapper = input.parentElement;
        inputWrapper.classList.add('success');

        // Remove error message if exists
        const errorMessage = inputWrapper.querySelector('.error-message');
        if (errorMessage) {
            errorMessage.remove();
        }

        this.isValid = true;
    }

    calculateBounty() {
        if (!this.isValid) {
            this.displayError('Please fix the input errors');
            return;
        }

        try {
            const startingStack = parseFloat(this.startingStackInput.value) || 0;
            const startingBounty = parseFloat(this.startingBountyInput.value) || 0;
            const currentBB = parseFloat(this.currentBBInput.value) || 0;
            const opponentBounty = parseFloat(this.opponentBountyInput.value) || 0;
            const potBB = parseFloat(this.potBBInput?.value) || 0;
            const callBB = parseFloat(this.callBBInput?.value) || 0;

            // Core calculation formula
            const bountyMultiplier = opponentBounty / startingBounty;
            const oneBountyValueInBB = (startingStack * 0.25) / currentBB;
            const totalBountyValueInBB = bountyMultiplier * oneBountyValueInBB;

            // Update display with animation
            this.updateResult(totalBountyValueInBB, {
                startingStack,
                startingBounty,
                currentBB,
                opponentBounty,
                bountyMultiplier,
                oneBountyValueInBB
            });

            // Equity calculation: call / (pot + bountyValue + call)
            const denominator = potBB + totalBountyValueInBB + callBB;
            const equity = denominator > 0 ? (callBB / denominator) : 0;

            // Update equity UI
            const equityPercentText = `${(equity * 100).toFixed(2)}%`;
            if (this.equityResultElement) {
                this.equityResultElement.textContent = equityPercentText;
                this.equityResultElement.classList.add('updating');
                setTimeout(() => this.equityResultElement.classList.remove('updating'), 300);
            }

            // Update formula text sections
            const equityFormulaStr = `${callBB} ÷ (${potBB} + ${totalBountyValueInBB.toFixed(2)} + ${callBB}) = ${equityPercentText}`;
            if (this.formulaTextElement) {
                const calcFormulaStr = `CALCULATION FORMULA: (${opponentBounty} ÷ ${startingBounty}) × ((${startingStack} × 0.25) ÷ ${currentBB}) = ${totalBountyValueInBB.toFixed(2)} BB`;
                this.formulaTextElement.textContent = calcFormulaStr;
            }
            if (this.equityFormulaTextElement) {
                this.equityFormulaTextElement.textContent = equityFormulaStr;
            }

        } catch (error) {
            console.error('Calculation error:', error);
            this.displayError('Calculation error occurred');
        }
    }

    updateResult(value, formulaData) {
        const formattedValue = value.toFixed(2);
        
        // Add animation class
        this.bountyValueElement.classList.add('updating');
        
        // Update value
        this.bountyValueElement.textContent = formattedValue;

        // Formula text is managed by calculateBounty for Equity; no update here

        // Remove animation class after animation completes
        setTimeout(() => {
            this.bountyValueElement.classList.remove('updating');
        }, 300);

        // Store previous value for comparison
        this.previousValue = formattedValue;
    }

    displayError(message) {
        this.bountyValueElement.textContent = '---';
        this.formulaTextElement.textContent = message;
        this.bountyValueElement.style.color = '#e53e3e';
    }

    // Utility methods
    formatNumber(num, decimals = 2) {
        return parseFloat(num).toFixed(decimals);
    }

    reset() {
        this.startingStackInput.value = '10000';
        this.startingBountyInput.value = '25';
        this.currentBBInput.value = '100';
        this.opponentBountyInput.value = '50';
        this.calculateBounty();
    }
    setLanguage(lang) {
        this.lang = lang;
        localStorage.setItem('pko_lang', lang);
        this.applyTranslations();
        this.calculateBounty();
    }

    applyTranslations() {
        const dict = {
            zh: {
                app_title: 'PKO 赏金换算器',
                app_subtitle: '专业赏金换算器',
                settings_title: '🏆 比赛设置',
                starting_stack: '初始筹码',
                chips_suffix: '筹码',
                starting_bounty: '初始赏金',
                current_title: '🎯 当前局面',
                current_bb: '当前大盲',
                opponent_bounty: '对手赏金',
                result_title: '赏金价值',
                result_unit: '大盲',
                formula_label_main: 'CALCULATION FORMULA',
                equity_title: '🟰 权益',
                pot_size: '底池大小',
                call_size: '跟注大小',
                equity_unit_label: '所需权益',
                equity_calc_label: '权益计算：',
                info_core_title: '核心法则',
                info_core_desc: '1个初始赏金 ≈ 初始筹码的25%'
            },
            en: {
                app_title: 'PKO Calculator',
                app_subtitle: 'Professional Bounty Converter',
                settings_title: '🏆 Tournament Settings',
                starting_stack: 'Starting Stack',
                chips_suffix: 'chips',
                starting_bounty: 'Starting Bounty',
                current_title: '🎯 Current Situation',
                current_bb: 'Current Big Blind',
                opponent_bounty: "Opponent's Bounty",
                result_title: 'Bounty Value',
                result_unit: 'Big Blinds',
                formula_label_main: 'CALCULATION FORMULA',
                equity_title: '🟰 Equity',
                pot_size: 'Pot Size',
                call_size: 'Call Size',
                equity_unit_label: 'Required Equity',
                equity_calc_label: 'Equity Calculation:',
                info_core_title: 'Core Rule',
                info_core_desc: '1 starting bounty ≈ 25% of starting chips'
            }
        }[this.lang];

        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            if (dict[key]) el.textContent = dict[key];
        });
    }
}

// Enhanced CSS for validation states
const additionalStyles = `
    .input-wrapper {
        position: relative;
    }
    
    .input-wrapper.focused input {
        border-color: #667eea;
        box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
    }
    
    .input-wrapper.error input {
        border-color: #fc8181;
        background-color: #fff5f5;
    }
    
    .input-wrapper.success input {
        border-color: #68d391;
        background-color: #f0fff4;
    }
    
    .error-message {
        position: absolute;
        top: 100%;
        left: 0;
        right: 0;
        margin-top: 4px;
        font-size: 12px;
        color: #e53e3e;
        font-weight: 500;
    }
`;

// Add additional styles to the page
const styleSheet = document.createElement('style');
styleSheet.textContent = additionalStyles;
document.head.appendChild(styleSheet);

// Initialize the calculator when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new PKOCalculator();
});

// Expose calculator to global scope for debugging
window.PKOCalculator = PKOCalculator;
