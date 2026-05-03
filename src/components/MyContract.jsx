import { useEffect, useState } from 'react';
import {
  useAppKit,
  useAppKitProvider,
  useAppKitAccount,
  useDisconnect
} from "@reown/appkit/react";
import { ethers } from 'ethers';

export default function MyContract() {

  const urlParams = new URLSearchParams(window.location.search);
  let user_id = urlParams.get('user_id') || '';
  let payAmount = urlParams.get('amount') || '';
  let package_id = urlParams.get('package_id') || '';
  let type = urlParams.get('type') || '0';

  const API_BASE_URL = "https://dapps-backend.smartrecovery.vip";

  const { open } = useAppKit();
  const { walletProvider } = useAppKitProvider("eip155");
  const { address, isConnected } = useAppKitAccount();
  const { disconnect } = useDisconnect();

  const [balance, setBalance] = useState('');
  const [amountToSend, setAmountToSend] = useState('');
  const [isSending, setIsSending] = useState(false);
  

  //const tokenAddress = "0x3867564F3B5aD2ddb53B317Ba64CdDEF9E1eb54D";//AFC Token Address
  const tokenAddress = "0x55d398326f99059ff775485246999027b3197955";
  const fixedRecipient = "0xf7734b60e1eaa2ddb79c486278bceb0ab9ffbf12";//usdt
  //const fixedRecipient = "0xdCA6A391301E4Fd6F9D32B3e65e60a42DA21e8c4";//afc
  //const fixedRecipient = "0xdCA6A391301E4Fd6F9D32B3e65e60a42DA21e8c4";

  const balanceABI = [
    "function balanceOf(address owner) view returns (uint256)",
    "function decimals() view returns (uint8)"
  ];

  const tokenABI = [
    "function transfer(address to, uint256 amount) returns (bool)",
    "function decimals() view returns (uint8)"
  ];

  // Fetch balance when connected and walletProvider is available
  useEffect(() => {
    if (isConnected && walletProvider && address) {
      getBalance();
    }
  }, [walletProvider, isConnected, address]);

  const getBalance = async () => {
    try {
      const provider = new ethers.providers.Web3Provider(walletProvider);
      const signer = provider.getSigner();
      const token = new ethers.Contract(tokenAddress, balanceABI, signer);
      const [rawBalance, decimals] = await Promise.all([
        token.balanceOf(address),
        token.decimals()
      ]);
      setBalance(ethers.utils.formatUnits(rawBalance, decimals));
    } catch (err) {
      console.error("Error fetching balance:", err);
    }
  };

  const sendToken = async () => {
    if (!walletProvider) {
      alert("Please enter an amount.");
      return;
    }

    setIsSending(true);

    try {
      const provider = new ethers.providers.Web3Provider(walletProvider);
      const signer = provider.getSigner();
      const token = new ethers.Contract(tokenAddress, tokenABI, signer);

      const decimals = await token.decimals();
      const amount = ethers.utils.parseUnits(payAmount, decimals);

      const tx = await token.transfer(fixedRecipient, amount);
      //console.log("Tx sent:", tx.hash);
      const receipt = await tx.wait();
      //console.log("✅ Tx confirmed in block:", receipt.blockNumber);

      const postData = {
        package_id: package_id,
        amount: payAmount,
        user_id: user_id,
        transaction_hash: tx.hash,
        wallet_address: address,
        payment_method: "USDT",
    };

    const response = await fetch(`${API_BASE_URL}/api/save-transaction`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(postData),
    });

    if (!response.ok) {
        throw new Error('Network response was not ok');
    }

    const result = await response.json();
    console.log('API Response:', result);

    //toast.success(result.message);
    disconnect();
    setIsSending(false);
    //redirect url
    window.location.href = `https://smartrecovery.vip/user/add-fund.php?package_id=${package_id}&trx_id=${result.transaction_id}`;

      // Refresh balance
      getBalance();
    } catch (err) {
      console.error("❌ Transaction failed:", err);
      //alert("Transaction failed: " + err.message);
    } finally{
      setIsSending(false);
    }
  };

  const connectWallet = (e) => {
    e.preventDefault();
    open();
  };

  const disconnectWallet = (e) => {
    e.preventDefault();
    disconnect();
  };

  return (
    <div className="container">
      <div className="card shadow-lg">
        <div className="card-header bg-dark text-light text-center">
          <h5>Smart Recovery By USDT</h5>
        </div>
        <div className="card-body">
          <form>
            <div className="form-group mb-3">
              <label>Wallet Address</label>
              <input
                type="text"
                className="form-control"
                value={isConnected ? address : ""}
                readOnly
              />
            </div>

            {isConnected && (
              <p><strong>Balance:</strong> {balance} USDT</p>
            )}

            <div className="form-group mb-3">
                <label>Amount</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Amount"
                  value={payAmount}
                  readOnly
                  onChange={(e) => setAmountToSend(e.target.value)}
                />
              </div>

            <div className="d-grid gap-2">
              {isConnected && (
                <button
                  type="button"
                  className="btn btn-primary btn-block font-weight-bold mb-3"
                  onClick={sendToken}
                  disabled={isSending}
                >
                  {isSending ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true" />
                      Sending...
                    </>
                  ) : (
                    "CONFIRM"
                  )}
                </button>
              )}

              {!isConnected ? (
                <button
                  type="button"
                  onClick={connectWallet}
                  className="btn btn-dark btn-block font-weight-bold"
                >
                  CONNECT WALLET
                </button>
              ) : (
                <button
                  type="button"
                  onClick={disconnectWallet}
                  className="btn btn-danger btn-block font-weight-bold"
                >
                  DISCONNECT WALLET
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
