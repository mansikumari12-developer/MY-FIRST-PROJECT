class WalletManager {
    constructor() {
        this.provider = null;
        this.signer = null;
        this.account = null;
        this.isConnected = false;
    }
    
    // Check if MetaMask is installed
    isMetaMaskInstalled() {
        return typeof window.ethereum !== 'undefined';
    }
    
    // Connect to MetaMask
    async connect() {
        if (!this.isMetaMaskInstalled()) {
            UI.showToast(
                'MetaMask Not Found',
                'Please install MetaMask to continue',
                'error'
            );
            return false;
        }
        
        try {
            UI.updateButtonState('connectBtn', true, 'Connecting...');
            
            // Request account access
            await window.ethereum.request({ method: 'eth_requestAccounts' });
            
            // Create provider and signer
            this.provider = new window.ethers.providers.Web3Provider(window.ethereum);
            this.signer = this.provider.getSigner();
            this.account = await this.signer.getAddress();
            this.isConnected = true;
            
            // Update UI
            UI.updateWalletUI(true, this.account);
            
            // Show success message
            UI.showToast(
                'Wallet Connected',
                `Connected to ${UI.formatAddress(this.account)}`,
                'success'
            );
            
            // Set up event listeners for account changes
            this.setupEventListeners();
            
            return true;
            
        } catch (error) {
            console.error('Error connecting wallet:', error);
            UI.showToast(
                'Connection Failed',
                error.message || 'Failed to connect wallet',
                'error'
            );
            return false;
        } finally {
            // Reset button
            const connectBtn = document.getElementById('connectBtn');
            connectBtn.disabled = false;
            connectBtn.innerHTML = '<i class="fas fa-wallet"></i> Connect MetaMask';
        }
    }
    
    // Disconnect wallet
    disconnect() {
        this.provider = null;
        this.signer = null;
        this.account = null;
        this.isConnected = false;
        
        // Update UI
        UI.updateWalletUI(false);
        UI.clearTokenInfo();
        
        // Show success message
        UI.showToast(
            'Wallet Disconnected',
            'Your wallet has been disconnected',
            'success'
        );
    }
    
    // Check for existing connection
    async checkExistingConnection() {
        if (!this.isMetaMaskInstalled()) return false;
        
        try {
            const accounts = await window.ethereum.request({ method: 'eth_accounts' });
            
            if (accounts.length > 0) {
                this.provider = new window.ethers.providers.Web3Provider(window.ethereum);
                this.signer = this.provider.getSigner();
                this.account = accounts[0];
                this.isConnected = true;
                
                // Update UI
                UI.updateWalletUI(true, this.account);
                
                // Set up event listeners
                this.setupEventListeners();
                
                return true;
            }
        } catch (error) {
            console.error('Error checking existing connection:', error);
        }
        
        return false;
    }
    
    // Set up event listeners for MetaMask events
    setupEventListeners() {
        if (!window.ethereum) return;
        
        // Account change
        window.ethereum.on('accountsChanged', (accounts) => {
            if (accounts.length === 0) {
                this.disconnect();
            } else {
                this.account = accounts[0];
                UI.updateWalletUI(true, this.account);
                
                // Refresh token info if available
                if (window.tokenManager && window.tokenManager.tokenAddress) {
                    window.tokenManager.loadTokenInfo();
                }
            }
        });
        
        // Chain change
        window.ethereum.on('chainChanged', () => {
            // Reload the page when chain changes
            window.location.reload();
        });
        
        // Disconnect
        window.ethereum.on('disconnect', () => {
            this.disconnect();
        });
    }
    
    // Get current network
    async getNetwork() {
        if (!this.provider) return null;
        
        try {
            return await this.provider.getNetwork();
        } catch (error) {
            console.error('Error getting network:', error);
            return null;
        }
    }
    
    // Get current balance (ETH)
    async getBalance() {
        if (!this.provider || !this.account) return null;
        
        try {
            const balance = await this.provider.getBalance(this.account);
            return window.ethers.utils.formatEther(balance);
        } catch (error) {
            console.error('Error getting balance:', error);
            return null;
        }
    }
}

// Create global wallet manager instance
window.walletManager = new WalletManager();