// Main Application Script

document.addEventListener('DOMContentLoaded', async function() {
    // Check if ethers is loaded
    if (typeof window.ethers === 'undefined') {
        console.error('Ethers.js library not loaded');
        setTimeout(() => {
            if (typeof window.ethers === 'undefined') {
                alert('Ethers.js library failed to load. Please refresh the page or check your internet connection.');
            } else {
                initializeApp();
            }
        }, 2000);
        return;
    }
    
    initializeApp();
});

async function initializeApp() {
    console.log('EtherBloom Portal - Initializing...');
    console.log('Ethers version:', window.ethers.version);
    
    // Initialize UI components
    UI.initTabs();
    
    // Check for existing wallet connection
    await window.walletManager.checkExistingConnection();
    
    // Set up event listeners
    setupEventListeners();
    
    // Set up form validators
    setupFormValidators();
}

function setupEventListeners() {
    // Wallet connection
    document.getElementById('connectBtn').addEventListener('click', async () => {
        await window.walletManager.connect();
    });
    
    document.getElementById('disconnectBtn').addEventListener('click', () => {
        window.walletManager.disconnect();
    });
    
    // Token loading
    document.getElementById('loadTokenBtn').addEventListener('click', async () => {
        const address = document.getElementById('tokenAddress').value;
        await window.tokenManager.loadToken(address);
    });
    
    // Token operations
    document.getElementById('transferBtn').addEventListener('click', async () => {
        const toAddress = document.getElementById('transferTo').value;
        const amount = document.getElementById('transferAmount').value;
        await window.tokenManager.transfer(toAddress, amount);
    });
    
    document.getElementById('approveBtn').addEventListener('click', async () => {
        const spenderAddress = document.getElementById('approveSpender').value;
        const amount = document.getElementById('approveAmount').value;
        await window.tokenManager.approve(spenderAddress, amount);
    });
    
    document.getElementById('transferFromBtn').addEventListener('click', async () => {
        const fromAddress = document.getElementById('transferFromOwner').value;
        const toAddress = document.getElementById('transferFromTo').value;
        const amount = document.getElementById('transferFromAmount').value;
        await window.tokenManager.transferFrom(fromAddress, toAddress, amount);
    });
}

function setupFormValidators() {
    // Transfer form validation
    const transferTo = document.getElementById('transferTo');
    const transferAmount = document.getElementById('transferAmount');
    
    [transferTo, transferAmount].forEach(input => {
        input.addEventListener('input', UI.updateTransferPreview);
    });
    
    // Address validation feedback
    const addressInputs = [
        'tokenAddress',
        'transferTo', 
        'approveSpender',
        'transferFromOwner',
        'transferFromTo'
    ];
    
    addressInputs.forEach(inputId => {
        const input = document.getElementById(inputId);
        input.addEventListener('blur', function() {
            if (this.value && !UI.isValidAddress(this.value)) {
                this.style.borderColor = 'hsl(0, 84.2%, 60.2%)';
                this.style.boxShadow = '0 0 0 2px hsl(0 84.2% 60.2% / 0.2)';
            } else {
                this.style.borderColor = '';
                this.style.boxShadow = '';
            }
        });
    });
    
    // Amount validation
    const amountInputs = [
        'transferAmount',
        'approveAmount', 
        'transferFromAmount'
    ];
    
    amountInputs.forEach(inputId => {
        const input = document.getElementById(inputId);
        input.addEventListener('input', function() {
            // Remove non-numeric characters except decimal point
            this.value = this.value.replace(/[^0-9.]/g, '');
            
            // Ensure only one decimal point
            const parts = this.value.split('.');
            if (parts.length > 2) {
                this.value = parts[0] + '.' + parts.slice(1).join('');
            }
        });
    });
}

// Utility functions for debugging
window.debugInfo = {
    getWalletInfo: () => {
        return {
            isConnected: window.walletManager.isConnected,
            account: window.walletManager.account,
            provider: !!window.walletManager.provider,
            signer: !!window.walletManager.signer
        };
    },
    
    getTokenInfo: () => {
        return {
            address: window.tokenManager.tokenAddress,
            contract: !!window.tokenManager.tokenContract,
            data: window.tokenManager.tokenData
        };
    },
    
    testConnection: async () => {
        if (window.walletManager.isConnected) {
            const network = await window.walletManager.getNetwork();
            const balance = await window.walletManager.getBalance();
            console.log('Network:', network);
            console.log('ETH Balance:', balance);
        } else {
            console.log('Wallet not connected');
        }
    }
};

// Global error handler
window.addEventListener('error', (event) => {
    console.error('Global error:', event.error);
    UI.showToast(
        'Application Error',
        'An unexpected error occurred. Please check the console.',
        'error'
    );
});

// Handle unhandled promise rejections
window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled promise rejection:', event.reason);
    UI.showToast(
        'Transaction Error',
        'A transaction error occurred. Please try again.',
        'error'
    );
});