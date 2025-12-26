package main

import (
	"encoding/json"
	"fmt"
	"log"
	"time"

	"github.com/hyperledger/fabric-contract-api-go/contractapi"
)

type SmartContract struct {
	contractapi.Contract
}

type RationToken struct {
	TokenID       string  `json:"tokenId"`
	BeneficiaryID string  `json:"beneficiaryId"` // Hashed Aadhaar
	MonthYear     string  `json:"monthYear"`
	Rice          float64 `json:"rice"`
	Wheat         float64 `json:"wheat"`
	Sugar         float64 `json:"sugar"`
	Status        string  `json:"status"` // ISSUED, CLAIMED, EXPIRED, SURRENDERED
	ClaimedBy     string  `json:"claimedBy"`
	ClaimedAt     string  `json:"claimedAt"`
	ClaimLocation string  `json:"claimLocation"`
	TransactionID string  `json:"transactionId"`
}

// InitLedger adds base data
func (s *SmartContract) InitLedger(ctx contractapi.TransactionContextInterface) error {
	tokens := []RationToken{
		{TokenID: "TOKEN001", BeneficiaryID: "hash_aadhaar_1", MonthYear: "122024", Rice: 10, Wheat: 5, Sugar: 2, Status: "ISSUED"},
		{TokenID: "TOKEN002", BeneficiaryID: "hash_aadhaar_2", MonthYear: "122024", Rice: 10, Wheat: 5, Sugar: 2, Status: "ISSUED"},
	}

	for _, token := range tokens {
		tokenJSON, err := json.Marshal(token)
		if err != nil {
			return err
		}
		err = ctx.GetStub().PutState(token.TokenID, tokenJSON)
		if err != nil {
			return fmt.Errorf("failed to put to world state. %v", err)
		}
	}
	return nil
}

// IssueTokens - Government issues monthly tokens
func (s *SmartContract) IssueTokens(ctx contractapi.TransactionContextInterface, tokensJSON string) (string, error) {
	var tokens []RationToken
	json.Unmarshal([]byte(tokensJSON), &tokens)

	for _, token := range tokens {
		token.Status = "ISSUED"
		tokenJSON, _ := json.Marshal(token)
		ctx.GetStub().PutState(token.TokenID, tokenJSON)
	}

	return fmt.Sprintf("Issued %d tokens successfully", len(tokens)), nil
}

// ClaimToken - Dealer claims token for beneficiary
func (s *SmartContract) ClaimToken(ctx contractapi.TransactionContextInterface, tokenId string, dealerId string, location string) (string, error) {
	tokenJSON, err := ctx.GetStub().GetState(tokenId)
	if err != nil {
		return "", fmt.Errorf("failed to read token: %v", err)
	}
	if tokenJSON == nil {
		return "", fmt.Errorf("token does not exist")
	}

	var token RationToken
	json.Unmarshal(tokenJSON, &token)

	if token.Status != "ISSUED" {
		return "", fmt.Errorf("token already %s", token.Status)
	}

	// Update token
	token.Status = "CLAIMED"
	token.ClaimedBy = dealerId
	token.ClaimedAt = time.Now().Format("2006-01-02 15:04:05")
	token.ClaimLocation = location
	token.TransactionID = ctx.GetStub().GetTxID()

	// Save back
	updatedJSON, _ := json.Marshal(token)
	ctx.GetStub().PutState(tokenId, updatedJSON)

	// Create event
	eventPayload := fmt.Sprintf(`{"tokenId":"%s","status":"CLAIMED","dealer":"%s"}`, tokenId, dealerId)
	ctx.GetStub().SetEvent("TokenClaimed", []byte(eventPayload))

	return fmt.Sprintf("Token %s claimed successfully. TX: %s", tokenId, token.TransactionID), nil
}

// GetMyTokens - Beneficiary views their tokens
// Uses GetStateByRange (works with LevelDB) and filters in memory
func (s *SmartContract) GetMyTokens(ctx contractapi.TransactionContextInterface, beneficiaryId string) ([]RationToken, error) {
	// Get all tokens using range query (works with LevelDB)
	resultsIterator, err := ctx.GetStub().GetStateByRange("", "")
	if err != nil {
		return nil, err
	}
	defer resultsIterator.Close()

	var tokens []RationToken
	for resultsIterator.HasNext() {
		queryResponse, err := resultsIterator.Next()
		if err != nil {
			return nil, err
		}
		var token RationToken
		json.Unmarshal(queryResponse.Value, &token)
		// Filter by beneficiaryId in memory
		if token.BeneficiaryID == beneficiaryId {
			tokens = append(tokens, token)
		}
	}
	return tokens, nil
}

// GetAllTokens - Admin view
func (s *SmartContract) GetAllTokens(ctx contractapi.TransactionContextInterface) ([]RationToken, error) {
	resultsIterator, err := ctx.GetStub().GetStateByRange("", "")
	if err != nil {
		return nil, err
	}
	defer resultsIterator.Close()

	var tokens []RationToken
	for resultsIterator.HasNext() {
		queryResponse, err := resultsIterator.Next()
		if err != nil {
			return nil, err
		}
		var token RationToken
		json.Unmarshal(queryResponse.Value, &token)
		tokens = append(tokens, token)
	}
	return tokens, nil
}

// SurrenderToken - Beneficiary surrenders unclaimed token
func (s *SmartContract) SurrenderToken(ctx contractapi.TransactionContextInterface, tokenId string) (string, error) {
	tokenJSON, err := ctx.GetStub().GetState(tokenId)
	if err != nil {
		return "", err
	}

	var token RationToken
	json.Unmarshal(tokenJSON, &token)

	if token.Status != "ISSUED" {
		return "", fmt.Errorf("token cannot be surrendered. Status: %s", token.Status)
	}

	token.Status = "SURRENDERED"
	updatedJSON, _ := json.Marshal(token)
	ctx.GetStub().PutState(tokenId, updatedJSON)

	return fmt.Sprintf("Token %s surrendered", tokenId), nil
}

func main() {
	chaincode, err := contractapi.NewChaincode(&SmartContract{})
	if err != nil {
		log.Panicf("Error creating rationtoken chaincode: %v", err)
	}
	if err := chaincode.Start(); err != nil {
		log.Panicf("Error starting rationtoken chaincode: %v", err)
	}
}

