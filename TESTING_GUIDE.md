# 🧪 RationChain Complete System Testing Guide

Step-by-step guide to test the entire RationChain system end-to-end.

---

## 📋 Pre-Testing Checklist

Before starting tests, ensure:

- [ ] **Fabric Network Running**
  ```bash
  # In WSL
  docker ps
  # Should show: orderer, peer0.org1, peer0.org2, ca_org1, ca_org2
  ```

- [ ] **Backend Server Running**
  ```bash
  # In WSL
  curl http://localhost:3000/api/dashboard
  # Should return JSON with stats
  ```

- [ ] **Frontend Running**
  - Browser open at: http://localhost:3001
  - Status shows: "Connected to Blockchain"

- [ ] **Ports Available**
  - Backend: 3000 ✅
  - Frontend: 3001 ✅
  - WebSocket: 8080 ✅

---

## 🧪 Test 1: Verify Initial System State

### 1.1 Check Dashboard Statistics

**Steps:**
1. Open browser: http://localhost:3001
2. Navigate to Dashboard (home page)
3. Check statistics cards:
   - Total Tokens: Should show 2 (from InitLedger)
   - Issued: Should show 2
   - Claimed: Should show 0
   - Surrendered: Should show 0

**Expected Result:**
- ✅ All statistics display correctly
- ✅ Progress bar shows 0% claimed
- ✅ Charts render without errors
- ✅ Recent transactions show 2 tokens

**Screenshot Areas:**
- Statistics cards (4 cards)
- Progress bar
- Charts section
- Recent transactions table

---

## 🧪 Test 2: Issue New Token (Government Function)

### 2.1 Navigate to Token Manager

**Steps:**
1. Click "Tokens" in navigation bar
2. Verify token table loads
3. Count existing tokens (should be 2)

### 2.2 Issue a New Token

**Steps:**
1. Click "Issue New Token" button
2. Fill the form:
   - **Beneficiary ID:** `hash_aadhaar_3`
   - **Rice:** `10` kg
   - **Wheat:** `5` kg
   - **Sugar:** `2` kg
3. Click "Issue Token"

**Expected Result:**
- ✅ Success message appears: "Token issued successfully!"
- ✅ Dialog closes automatically
- ✅ New token appears in table
- ✅ Token ID format: `TOKEN<timestamp>`
- ✅ Status: `ISSUED`
- ✅ Live Transactions panel shows "X Tokens Issued"

**Verify in Backend:**
```bash
# In WSL
curl http://localhost:3000/api/tokens | jq '.data | length'
# Should return 3 (or more)
```

**Verify on Blockchain:**
```bash
# In WSL
cd fabric-samples/test-network
export CORE_PEER_TLS_ENABLED=true
export CORE_PEER_LOCALMSPID="Org1MSP"
export CORE_PEER_TLS_ROOTCERT_FILE=${PWD}/organizations/peerOrganizations/org1.example.com/peers/peer0.org1.example.com/tls/ca.crt
export CORE_PEER_MSPCONFIGPATH=${PWD}/organizations/peerOrganizations/org1.example.com/users/Admin@org1.example.com/msp
export CORE_PEER_ADDRESS=localhost:7051

peer chaincode query -C rationchain -n rationtoken -c '{"function":"GetAllTokens","Args":[]}'
# Should show new token in JSON response
```

**✅ Test 2 Pass Criteria:**
- Token issued successfully
- Appears in UI table
- Recorded on blockchain
- Live transaction notification received

---

## 🧪 Test 3: View Tokens as Beneficiary

### 3.1 Navigate to Beneficiary Portal

**Steps:**
1. Click "Beneficiary" in navigation bar
2. Verify beneficiary form loads

### 3.2 View Beneficiary Tokens

**Steps:**
1. Enter Beneficiary ID: `hash_aadhaar_1`
2. Click "View My Tokens"

**Expected Result:**
- ✅ Table displays all tokens for this beneficiary
- ✅ Shows: Token ID, Month/Year, Rice, Wheat, Sugar, Status
- ✅ Status badges display correctly:
  - ISSUED: Orange/Yellow badge
  - CLAIMED: Green badge
  - SURRENDERED: Purple badge
- ✅ If tokens exist, they're displayed
- ✅ If no tokens, shows appropriate message

**Test Multiple Beneficiaries:**
1. Try `hash_aadhaar_2` - Should show tokens
2. Try `hash_aadhaar_3` - Should show newly issued token
3. Try `hash_aadhaar_999` - Should show "No tokens found"

**✅ Test 3 Pass Criteria:**
- Can view tokens by beneficiary ID
- Correct tokens displayed
- Status badges render correctly
- Handles empty results gracefully

---

## 🧪 Test 4: Claim Token (Dealer Function)

### 4.1 Navigate to Dealer Portal

**Steps:**
1. Click "Dealer" in navigation bar
2. Verify dealer form loads
3. Check dealer ID is pre-filled: `DEALER001`

### 4.2 Claim a Token

**Steps:**
1. Find an ISSUED token from Test 2 (e.g., `TOKEN001` or newly issued token)
2. Enter Token ID: `TOKEN001` (or any ISSUED token)
3. Enter Location: `Fair Price Shop #123, Hyderabad, Telangana`
4. Click "Claim Token"

**Expected Result:**
- ✅ Success message: "Token claimed successfully! TX: <transaction_id>"
- ✅ Token status changes to CLAIMED
- ✅ Live Transactions panel shows claim event
- ✅ Token table updates automatically
- ✅ ClaimedBy field shows: `DEALER001`
- ✅ ClaimLocation shows entered location
- ✅ ClaimedAt timestamp is recorded

**Verify Token Status Changed:**
1. Go back to "Tokens" page
2. Find the claimed token
3. Verify Status is now `CLAIMED`
4. Verify Claimed By shows `DEALER001`

**Verify on Blockchain:**
```bash
# In WSL
peer chaincode query -C rationchain -n rationtoken -c '{"function":"GetAllTokens","Args":[]}' | jq '.[] | select(.TokenID=="TOKEN001")'
# Should show Status: "CLAIMED" and ClaimedBy: "DEALER001"
```

**Test Error Cases:**
1. Try claiming already CLAIMED token → Should show error
2. Try claiming non-existent token → Should show error
3. Try claiming with empty location → Should show validation error

**✅ Test 4 Pass Criteria:**
- Token claimed successfully
- Status updated to CLAIMED
- Transaction recorded on blockchain
- Live notification received
- Error handling works correctly

---

## 🧪 Test 5: Surrender Token (Beneficiary Function)

### 5.1 Issue a Token for Surrender Test

**Steps:**
1. Go to "Tokens" page
2. Issue a new token:
   - Beneficiary ID: `hash_aadhaar_test`
   - Rice: 10, Wheat: 5, Sugar: 2
3. Note the Token ID

### 5.2 Surrender the Token

**Steps:**
1. Go to "Beneficiary" page
2. Enter Beneficiary ID: `hash_aadhaar_test`
3. Click "View My Tokens"
4. Find the ISSUED token
5. Click "Surrender" button
6. Confirm surrender

**Expected Result:**
- ✅ Success message: "Token surrendered successfully"
- ✅ Token status changes to SURRENDERED
- ✅ Token disappears from "View My Tokens" (or shows as surrendered)
- ✅ Dashboard statistics update
- ✅ Cannot claim surrendered token

**Verify Status:**
1. Go to "Tokens" page
2. Find surrendered token
3. Verify Status is `SURRENDERED`

**Test Error Cases:**
1. Try surrendering CLAIMED token → Should show error
2. Try surrendering already SURRENDERED token → Should show error

**✅ Test 5 Pass Criteria:**
- Token surrendered successfully
- Status updated correctly
- Error handling works
- Statistics update

---

## 🧪 Test 6: Dashboard Statistics Update

### 6.1 Perform Multiple Operations

**Steps:**
1. Issue 2 new tokens
2. Claim 1 token
3. Surrender 1 token
4. Refresh dashboard

**Expected Result:**
- ✅ Total Tokens increases
- ✅ Issued count updates
- ✅ Claimed count increases
- ✅ Surrendered count increases
- ✅ Progress bar updates percentage
- ✅ Charts reflect new data
- ✅ Recent transactions show latest 10

**Verify Calculations:**
- Total = Issued + Claimed + Surrendered (approximately)
- Progress % = (Claimed / Total) * 100

**✅ Test 6 Pass Criteria:**
- All statistics update correctly
- Calculations are accurate
- Charts reflect changes
- Recent transactions update

---

## 🧪 Test 7: Live Transactions Feed

### 7.1 Monitor Live Feed

**Steps:**
1. Open Dashboard
2. Check right sidebar "Live Transactions" panel
3. Verify connection status shows "Connected"

### 7.2 Trigger Live Events

**Steps:**
1. Issue a new token → Should appear in live feed
2. Claim a token → Should appear in live feed
3. Issue multiple tokens → Should show multiple entries

**Expected Result:**
- ✅ Connection status: "Connected" (green)
- ✅ Token issued events appear
- ✅ Token claimed events appear
- ✅ Events show timestamp
- ✅ Events show relevant details (token ID, dealer, location)
- ✅ Feed updates in real-time (no page refresh needed)
- ✅ Latest events appear at top

**Test Disconnection:**
1. Stop backend server
2. Verify feed shows "Disconnected"
3. Restart backend
4. Verify feed reconnects

**✅ Test 7 Pass Criteria:**
- Live feed connects successfully
- Events appear in real-time
- Connection status updates correctly
- Reconnection works

---

## 🧪 Test 8: Complete End-to-End Flow

### 8.1 Full User Journey

**Scenario:** Government issues token → Beneficiary views → Dealer claims → Beneficiary verifies

**Steps:**

1. **Government Issues Token:**
   - Go to "Tokens" page
   - Issue token for: `hash_aadhaar_e2e`
   - Rice: 10, Wheat: 5, Sugar: 2
   - Note Token ID

2. **Beneficiary Views Token:**
   - Go to "Beneficiary" page
   - Enter: `hash_aadhaar_e2e`
   - View tokens
   - Verify token appears with status ISSUED

3. **Dealer Claims Token:**
   - Go to "Dealer" page
   - Enter Token ID from step 1
   - Enter location: `Test Shop, Test City`
   - Claim token

4. **Beneficiary Verifies Claim:**
   - Go back to "Beneficiary" page
   - View tokens again
   - Verify token status is now CLAIMED
   - Verify claim details (location, timestamp)

5. **Admin Verifies in Dashboard:**
   - Go to Dashboard
   - Verify statistics updated
   - Check recent transactions
   - Verify token in "Tokens" page shows CLAIMED

**Expected Result:**
- ✅ Complete flow works end-to-end
- ✅ Data persists across all views
- ✅ Status updates correctly
- ✅ All users see consistent data
- ✅ Blockchain records all transactions

**✅ Test 8 Pass Criteria:**
- Complete user journey works
- Data consistency maintained
- Blockchain integrity verified
- All user roles function correctly

---

## 🧪 Test 9: Error Handling & Edge Cases

### 9.1 Test Error Scenarios

**Test Cases:**

1. **Invalid Token ID:**
   - Try claiming token: `INVALID_TOKEN`
   - Expected: Error message displayed

2. **Already Claimed Token:**
   - Try claiming a CLAIMED token again
   - Expected: Error message

3. **Empty Fields:**
   - Try issuing token with empty beneficiary ID
   - Expected: Validation error

4. **Network Errors:**
   - Stop backend server
   - Try performing operations
   - Expected: Error messages displayed
   - Restart backend
   - Expected: Operations resume

5. **Invalid Beneficiary ID:**
   - Try viewing tokens for non-existent beneficiary
   - Expected: Empty result or appropriate message

**✅ Test 9 Pass Criteria:**
- All error cases handled gracefully
- User-friendly error messages
- System recovers from errors
- No crashes or undefined behavior

---

## 🧪 Test 10: Performance & Load

### 10.1 Multiple Operations

**Steps:**
1. Issue 10 tokens rapidly
2. Claim 5 tokens
3. View dashboard
4. Check response times

**Expected Result:**
- ✅ All operations complete successfully
- ✅ UI remains responsive
- ✅ No memory leaks
- ✅ Dashboard loads within 2-3 seconds

### 10.2 Concurrent Users Simulation

**Steps:**
1. Open multiple browser tabs
2. Perform different operations simultaneously
3. Verify data consistency

**Expected Result:**
- ✅ No data conflicts
- ✅ All operations succeed
- ✅ Blockchain maintains consistency

**✅ Test 10 Pass Criteria:**
- System handles multiple operations
- Performance acceptable
- No data corruption
- Blockchain consistency maintained

---

## 📊 Test Results Summary

Create a test results document:

| Test # | Test Name | Status | Notes |
|--------|-----------|--------|-------|
| 1 | Initial System State | ⬜ | |
| 2 | Issue Token | ⬜ | |
| 3 | View Beneficiary Tokens | ⬜ | |
| 4 | Claim Token | ⬜ | |
| 5 | Surrender Token | ⬜ | |
| 6 | Dashboard Statistics | ⬜ | |
| 7 | Live Transactions | ⬜ | |
| 8 | End-to-End Flow | ⬜ | |
| 9 | Error Handling | ⬜ | |
| 10 | Performance | ⬜ | |

---

## 🎯 Success Criteria

**System is fully functional if:**
- ✅ All 10 tests pass
- ✅ No critical errors
- ✅ Data persists correctly
- ✅ Blockchain integrity maintained
- ✅ Real-time updates work
- ✅ Error handling works
- ✅ Performance acceptable

---

## 🐛 Troubleshooting During Testing

### Issue: Token not appearing after issue
**Solution:** Check backend logs, verify blockchain transaction

### Issue: Live feed not updating
**Solution:** Check WebSocket connection, verify backend WebSocket server

### Issue: Statistics not updating
**Solution:** Refresh page, check API response

### Issue: Claim fails
**Solution:** Verify token status is ISSUED, check backend logs

---

## 📝 Testing Checklist

Use this checklist during testing:

- [ ] Test 1: Initial state verified
- [ ] Test 2: Issue token works
- [ ] Test 3: View tokens works
- [ ] Test 4: Claim token works
- [ ] Test 5: Surrender token works
- [ ] Test 6: Statistics update
- [ ] Test 7: Live feed works
- [ ] Test 8: End-to-end flow works
- [ ] Test 9: Error handling works
- [ ] Test 10: Performance acceptable

---

**🎉 Complete Testing Guide!**

Follow these tests systematically to verify your RationChain system is working correctly.

