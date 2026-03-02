class UI {
    // Toast notifications
    static showToast(title, description, type = 'success') {
        const container = document.getElementById('toastContainer');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        toast.innerHTML = `
            <div class="toast-header">
                <div class="toast-title">${title}</div>
                <button class="toast-close" onclick="this.parentElement.parentElement.remove()">×</button>
            </div>
            <div class="toast-description">${description}</div>
        `;
        
        container.appendChild(toast);
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            if (toast.parentNode) {
                toast.remove();
            }
        }, 5000);
    }
    
    // Loading overlay
    static showLoading() {
        document.getElementById('loadingOverlay').classList.remove('hidden');
    }
    
    static hideLoading() {
        document.getElementById('loadingOverlay').classList.add('hidden');
    }
    
    // Update button state
    static updateButtonState(buttonId, loading, text = '') {
        const button = document.getElementById(buttonId);
        if (loading) {
            button.disabled = true;
            button.innerHTML = `
                <div class="loading-spinner" style="width: 1rem; height: 1rem; margin-right: 0.5rem;"></div>
                ${text || 'Processing...'}
            `;
        } else {
            button.disabled = false;
        }
    }
    
    // Format address
    static formatAddress(address) {
        if (!address) return '';
        return `${address.slice(0, 6)}...${address.slice(-4)}`;
    }
    
    // Format number with commas
    static formatNumber(value, decimals = 18) {
        if (!value) return '0';
        const num = parseFloat(window.ethers.utils.formatUnits(value, decimals));
        if (num >= 1000000000) {
            return (num / 1000000000).toFixed(2) + 'B';
        } else if (num >= 1000000) {
            return (num / 1000000).toFixed(2) + 'M';
        } else if (num >= 1000) {
            return (num / 1000).toFixed(2) + 'K';
        }
        return num.toFixed(6);
    }
    
    // Validate Ethereum address
    static isValidAddress(address) {
        return window.ethers.utils.isAddress(address);
    }
    
    // Update wallet UI
    static updateWalletUI(isConnected, account = null) {
        const connectSection = document.getElementById('walletConnect');
        const connectedSection = document.getElementById('walletConnected');
        
        if (isConnected && account) {
            connectSection.classList.add('hidden');
            connectedSection.classList.remove('hidden');
            document.getElementById('connectedAddress').textContent = this.formatAddress(account);
        } else {
            connectSection.classList.remove('hidden');
            connectedSection.classList.add('hidden');
        }
    }
    
    // Update token info UI
    static updateTokenInfo(tokenData) {
        document.getElementById('tokenName').textContent = tokenData.name || '-';
        document.getElementById('tokenSymbol').textContent = tokenData.symbol || '-';
        document.getElementById('totalSupply').textContent = tokenData.totalSupply ? 
            this.formatNumber(tokenData.totalSupply, tokenData.decimals) : '-';
        document.getElementById('userBalance').textContent = tokenData.userBalance ? 
            this.formatNumber(tokenData.userBalance, tokenData.decimals) : '-';
    }
    
    // Clear token info
    static clearTokenInfo() {
        document.getElementById('tokenName').textContent = '-';
        document.getElementById('tokenSymbol').textContent = '-';
        document.getElementById('totalSupply').textContent = '-';
        document.getElementById('userBalance').textContent = '-';
    }
    
    // Update transfer preview
    static updateTransferPreview() {
        const to = document.getElementById('transferTo').value;
        const amount = document.getElementById('transferAmount').value;
        const preview = document.getElementById('transferPreview');
        
        if (to && amount && this.isValidAddress(to)) {
            preview.classList.remove('hidden');
            document.getElementById('previewTo').textContent = this.formatAddress(to);
            document.getElementById('previewAmount').textContent = `${amount} ETB`;
        } else {
            preview.classList.add('hidden');
        }
    }
    
    // Tab functionality
    static initTabs() {
        const tabButtons = document.querySelectorAll('.tab-btn');
        const tabContents = document.querySelectorAll('.tab-content');
        
        tabButtons.forEach(button => {
            button.addEventListener('click', () => {
                const targetTab = button.getAttribute('data-tab');
                
                // Remove active class from all buttons and contents
                tabButtons.forEach(btn => btn.classList.remove('active'));
                tabContents.forEach(content => content.classList.remove('active'));
                
                // Add active class to clicked button and corresponding content
                button.classList.add('active');
                document.getElementById(targetTab + 'Tab').classList.add('active');
            });
        });
    }
    
    // Reset forms
    static resetTransferForm() {
        document.getElementById('transferTo').value = '';
        document.getElementById('transferAmount').value = '';
        document.getElementById('transferPreview').classList.add('hidden');
    }
    
    static resetApprovalForm() {
        document.getElementById('approveSpender').value = '';
        document.getElementById('approveAmount').value = '';
    }
    
    static resetTransferFromForm() {
        document.getElementById('transferFromOwner').value = '';
        document.getElementById('transferFromTo').value = '';
        document.getElementById('transferFromAmount').value = '';
    }
}