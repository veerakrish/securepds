# ⚡ Quick Start for Demonstration

## 🚀 Fast Startup (3 Steps)

### Terminal 1: Fabric Network (WSL)
```bash
cd ~/rationchain/fabric-samples/test-network
./network.sh up createChannel -c rationchain -ca
# Keep running
```

### Terminal 2: Backend (WSL)
```bash
cd /mnt/c/Users/veeru/Downloads/BCFP/backend
node server.js
# Keep running - should show "✅ Server started successfully"
```

### Terminal 3: Frontend (Windows PowerShell)
```powershell
cd C:\Users\veeru\Downloads\BCFP\frontend
npm start
# Browser opens automatically
```

---

## ✅ Verification (30 seconds)

1. **Check Backend:**
   ```bash
   curl http://localhost:3000/api/health
   # Should return: {"success":true,...}
   ```

2. **Check Frontend:**
   - Open: http://localhost:3001
   - Status should show: "Connected to Blockchain" ✅

---

## 🎬 5-Minute Demo Flow

### 1. Issue Tokens (1 min)
- Go to "TOKENS" page
- Click "ISSUE NEW TOKEN"
- Issue 3 tokens:
  - Beneficiary: `hash_aadhaar_001`, Rice: 10, Wheat: 5, Sugar: 2
  - Beneficiary: `hash_aadhaar_002`, Rice: 10, Wheat: 5, Sugar: 2
  - Beneficiary: `hash_aadhaar_003`, Rice: 10, Wheat: 5, Sugar: 2

### 2. Show Dashboard (1 min)
- Go to "DASHBOARD"
- Show updated statistics
- Show charts with data
- Explain real-time updates

### 3. Claim Token (1 min)
- Go to "DEALER" page
- Enter Token ID from tokens table
- Dealer ID: `DEALER001`
- Location: `Shop 1, Main Street`
- Click "Claim Token"
- Show status change and live transaction

### 4. Show Beneficiary View (1 min)
- Go to "BENEFICIARY" page
- Enter: `hash_aadhaar_001`
- Show their tokens
- Show claim status

### 5. Real-Time Demo (1 min)
- Open Dashboard in one tab
- Issue token in Tokens tab
- Watch Dashboard update automatically
- Show live transaction notification

---

## 🎤 Key Points to Mention

1. **Transparency:** All transactions on blockchain
2. **Immutability:** Cannot be altered
3. **Real-Time:** Instant updates via WebSocket
4. **Multi-Role:** Government, Dealers, Beneficiaries
5. **Audit Trail:** Complete history of all transactions

---

## 🛑 Stop Services (After Demo)

### Stop Frontend
- Press `Ctrl+C` in frontend terminal

### Stop Backend
- Press `Ctrl+C` in backend terminal

### Stop Fabric Network (Optional)
```bash
cd ~/rationchain/fabric-samples/test-network
./network.sh down
```

---

**Ready to demonstrate! 🎉**

