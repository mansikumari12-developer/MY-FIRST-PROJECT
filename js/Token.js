class TokenManager {
    constructor() {
        this.tokenAddress =0xe06576F5052b0195C4304dFd5cf672Bb149751fe;
        this.tokenData = {};
        
        // ERC-20 ABI
        this.tokenABI = [
            'function name() view returns (string)',
            'function symbol() view returns (string)',
            'function decimals() view returns (uint8)',
            'function totalSupply() view returns (uint256)',
            'function balanceOf(address) view returns (uint256)',
            'function transfer(address to, uint256 amount) returns (bool)',
            'function approve(address spender, uint256 amount) returns (bool)',
            'function transferFrom(address from, address to, uint256 amount) returns (bool)',
            'function allowance(address owner, address spender) view returns (uint256)'
        ];
    }
    
    // Load token contract
    async loadToken(address) {
        if (!UI.isValidAddress(address)) {
            UI.showToast('Invalid Address', 'Please enter a valid contract address', 'error');
            return false;
        }
        
        if (!window.walletManager.isConnected) {
            UI.showToast('Wallet Not Connected', 'Please connect your wallet first', 'error');
            return false;
        }
        
        try {
            UI.updateButtonState('loadTokenBtn', true, 'Loading...');
            
            this.tokenAddress = address;
            this.tokenContract = new window.ethers.Contract(
                address,
                this.tokenABI,
                window.walletManager.signer
            );
            
            // Load token information
            await this.loadTokenInfo();
            
            UI.showToast('Token Loaded', 'Token contract loaded successfully', 'success');
            return true;
            
        } catch (error) {
            console.error('Error loading token:', error);
            UI.showToast('Loading Failed', 'Failed to load token contract', 'error');
            return false;
        } finally {
            const loadBtn = document.getElementById('loadTokenBtn');
            loadBtn.disabled = false;
            loadBtn.innerHTML = 'Load Token';
        }
    }
    
    // Load token information
    async loadTokenInfo() {
        if (!this.tokenContract || !window.walletManager.account) return;
        
        try {
            const [name, symbol, decimals, totalSupply, userBalance] = await Promise.all([
                this.tokenContract.name(),
                this.tokenContract.symbol(),
                this.tokenContract.decimals(),
                this.tokenContract.totalSupply(),
                this.tokenContract.balanceOf(window.walletManager.account)
            ]);
            
            this.tokenData = {
                name,
                symbol,
                decimals,
                totalSupply,
                userBalance
            };
            
            UI.updateTokenInfo(this.tokenData);
            
        } catch (error) {
            console.error('Error loading token info:', error);
            UI.showToast('Error', 'Failed to load token information', 'error');
        }
    }
    
    // Transfer tokens
    async transfer(toAddress, amount) {
        if (!this.validateTransfer(toAddress, amount)) return false;
        
        try {
            UI.showLoading();
            
            const decimals = this.tokenData.decimals || 18;
            const amountWei = window.ethers.utils.parseUnits(amount.toString(), decimals);
            
            // Check balance
            const balance = this.tokenData.userBalance;
            if (amountWei.gt(balance)) {
                UI.showToast('Insufficient Balance', 'You do not have enough tokens', 'error');
                return false;
            }
            
            // Send transaction
            const tx = await this.tokenContract.transfer(toAddress, amountWei);
            
            UI.showToast('Transaction Sent', `Transaction hash: ${tx.hash}`, 'success');
            
            // Wait for confirmation
            await tx.wait();
            
            UI.showToast('Transfer Complete', 'Tokens transferred successfully', 'success');
            
            // Refresh balance
            await this.loadTokenInfo();
            UI.resetTransferForm();
            
            return true;
            
        } catch (error) {
            console.error('Transfer error:', error);
            UI.showToast('Transfer Failed', error.message || 'Transaction failed', 'error');
            return false;
        } finally {
            UI.hideLoading();
        }
    }
    
    // Approve spender
    async approve(spenderAddress, amount) {
        if (!this.validateApproval(spenderAddress, amount)) return false;
        
        try {
            UI.showLoading();
            
            const decimals = this.tokenData.decimals || 18;
            const amountWei = window.ethers.utils.parseUnits(amount.toString(), decimals);
            
            // Send transaction
            const tx = await this.tokenContract.approve(spenderAddress, amountWei);
            
            UI.showToast('Transaction Sent', `Transaction hash: ${tx.hash}`, 'success');
            
            // Wait for confirmation
            await tx.wait();
            
            UI.showToast('Approval Complete', 'Spender approved successfully', 'success');
            UI.resetApprovalForm();
            
            return true;
            
        } catch (error) {
            console.error('Approval error:', error);
            UI.showToast('Approval Failed', error.message || 'Transaction failed', 'error');
            return false;
        } finally {
            UI.hideLoading();
        }
    }
    
    // Transfer from (using allowance)
    async transferFrom(fromAddress, toAddress, amount) {
        if (!this.validateTransferFrom(fromAddress, toAddress, amount)) return false;
        
        try {
            UI.showLoading();
            
            const decimals = this.tokenData.decimals || 18;
            const amountWei = window.ethers.utils.parseUnits(amount.toString(), decimals);
            
            // Check allowance
            const allowance = await this.tokenContract.allowance(fromAddress, window.walletManager.account);
            if (amountWei.gt(allowance)) {
                UI.showToast('Insufficient Allowance', 'You do not have enough allowance', 'error');
                return false;
            }
            
            // Send transaction
            const tx = await this.tokenContract.transferFrom(fromAddress, toAddress, amountWei);
            
            UI.showToast('Transaction Sent', `Transaction hash: ${tx.hash}`, 'success');
            
            // Wait for confirmation
            await tx.wait();
            
            UI.showToast('Transfer Complete', 'Tokens transferred successfully', 'success');
            UI.resetTransferFromForm();
            
            return true;
            
        } catch (error) {
            console.error('TransferFrom error:', error);
            UI.showToast('Transfer Failed', error.message || 'Transaction failed', 'error');
            return false;
        } finally {
            UI.hideLoading();
        }
    }
    
    // Validation functions
    validateTransfer(toAddress, amount) {
        if (!this.tokenContract) {
            UI.showToast('No Token', 'Please load a token contract first', 'error');
            return false;
        }
        
        if (!UI.isValidAddress(toAddress)) {
            UI.showToast('Invalid Address', 'Please enter a valid recipient address', 'error');
            return false;
        }
        
        if (!amount || parseFloat(amount) <= 0) {
            UI.showToast('Invalid Amount', 'Please enter a valid amount', 'error');
            return false;
        }
        
        return true;
    }
    
    validateApproval(spenderAddress, amount) {
        if (!this.tokenContract) {
            UI.showToast('No Token', 'Please load a token contract first', 'error');
            return false;
        }
        
        if (!UI.isValidAddress(spenderAddress)) {
            UI.showToast('Invalid Address', 'Please enter a valid spender address', 'error');
            return false;
        }
        
        if (!amount || parseFloat(amount) <= 0) {
            UI.showToast('Invalid Amount', 'Please enter a valid amount', 'error');
            return false;
        }
        
        return true;
    }
    
    validateTransferFrom(fromAddress, toAddress, amount) {
        if (!this.tokenContract) {
            UI.showToast('No Token', 'Please load a token contract first', 'error');
            return false;
        }
        
        if (!UI.isValidAddress(fromAddress)) {
            UI.showToast('Invalid From Address', 'Please enter a valid from address', 'error');
            return false;
        }
        
        if (!UI.isValidAddress(toAddress)) {
            UI.showToast('Invalid To Address', 'Please enter a valid to address', 'error');
            return false;
        }
        
        if (!amount || parseFloat(amount) <= 0) {
            UI.showToast('Invalid Amount', 'Please enter a valid amount', 'error');
            return false;
        }
        
        return true;
    }
}

// Create global token manager instance
window.tokenManager = new TokenManager();