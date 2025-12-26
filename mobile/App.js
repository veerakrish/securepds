import React, { useState, useEffect } from 'react';
import { StyleSheet, View, ScrollView, Alert } from 'react-native';
import { Provider as PaperProvider, Card, Title, Paragraph, Button, TextInput, Chip, FAB } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:3000/api';

export default function App() {
  const [beneficiaryId, setBeneficiaryId] = useState('');
  const [tokens, setTokens] = useState([]);
  const [loading, setLoading] = useState(false);
  const [aadhaar, setAadhaar] = useState('');

  useEffect(() => {
    loadStoredBeneficiary();
  }, []);

  const loadStoredBeneficiary = async () => {
    try {
      const stored = await AsyncStorage.getItem('beneficiaryId');
      if (stored) {
        setBeneficiaryId(stored);
        fetchTokens(stored);
      }
    } catch (error) {
      console.error('Error loading stored beneficiary:', error);
    }
  };

  const verifyAadhaar = async () => {
    if (!aadhaar || aadhaar.length !== 12) {
      Alert.alert('Error', 'Please enter a valid 12-digit Aadhaar number');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API_BASE_URL}/verify-aadhaar`, {
        aadhaar: aadhaar
      });

      if (response.data.success) {
        const hashedId = response.data.hashedId;
        setBeneficiaryId(hashedId);
        await AsyncStorage.setItem('beneficiaryId', hashedId);
        await fetchTokens(hashedId);
        Alert.alert('Success', 'Aadhaar verified! Tokens loaded.');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to verify Aadhaar. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fetchTokens = async (id) => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/tokens/${id}`);
      if (response.data.success) {
        setTokens(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching tokens:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSurrenderToken = async (tokenId) => {
    Alert.alert(
      'Surrender Token',
      'Are you sure you want to surrender this token?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Surrender',
          onPress: async () => {
            try {
              const response = await axios.post(`${API_BASE_URL}/tokens/surrender`, {
                tokenId
              });
              if (response.data.success) {
                Alert.alert('Success', 'Token surrendered successfully');
                fetchTokens(beneficiaryId);
              }
            } catch (error) {
              Alert.alert('Error', error.response?.data?.error || 'Failed to surrender token');
            }
          }
        }
      ]
    );
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'CLAIMED':
        return '#4caf50';
      case 'ISSUED':
        return '#ff9800';
      case 'SURRENDERED':
        return '#9c27b0';
      default:
        return '#757575';
    }
  };

  return (
    <PaperProvider>
      <SafeAreaView style={styles.container}>
        <ScrollView>
          <View style={styles.header}>
            <Title style={styles.title}>🛒 RationChain</Title>
            <Paragraph>AP PDS Mobile App</Paragraph>
          </View>

          {!beneficiaryId ? (
            <Card style={styles.card}>
              <Card.Content>
                <Title>Verify Aadhaar</Title>
                <Paragraph>Enter your 12-digit Aadhaar number to view your ration tokens</Paragraph>
                <TextInput
                  label="Aadhaar Number"
                  value={aadhaar}
                  onChangeText={setAadhaar}
                  keyboardType="numeric"
                  maxLength={12}
                  style={styles.input}
                />
                <Button
                  mode="contained"
                  onPress={verifyAadhaar}
                  loading={loading}
                  style={styles.button}
                >
                  Verify & Load Tokens
                </Button>
              </Card.Content>
            </Card>
          ) : (
            <>
              <Card style={styles.card}>
                <Card.Content>
                  <View style={styles.beneficiaryInfo}>
                    <Paragraph>Beneficiary ID:</Paragraph>
                    <Chip>{beneficiaryId.substring(0, 15)}...</Chip>
                  </View>
                  <Button
                    mode="outlined"
                    onPress={() => fetchTokens(beneficiaryId)}
                    loading={loading}
                    style={styles.button}
                  >
                    Refresh Tokens
                  </Button>
                </Card.Content>
              </Card>

              {tokens.length === 0 ? (
                <Card style={styles.card}>
                  <Card.Content>
                    <Paragraph style={styles.emptyText}>
                      No tokens found. Tokens are issued monthly by the government.
                    </Paragraph>
                  </Card.Content>
                </Card>
              ) : (
                tokens.map((token) => (
                  <Card key={token.TokenID} style={styles.card}>
                    <Card.Content>
                      <View style={styles.tokenHeader}>
                        <Title>{token.TokenID}</Title>
                        <Chip
                          style={{ backgroundColor: getStatusColor(token.Status) }}
                          textStyle={{ color: '#fff' }}
                        >
                          {token.Status}
                        </Chip>
                      </View>
                      
                      <Paragraph style={styles.monthYear}>
                        Month/Year: {token.MonthYear}
                      </Paragraph>

                      <View style={styles.rationDetails}>
                        <View style={styles.rationItem}>
                          <Paragraph style={styles.rationLabel}>Rice:</Paragraph>
                          <Paragraph style={styles.rationValue}>{token.Rice} kg</Paragraph>
                        </View>
                        <View style={styles.rationItem}>
                          <Paragraph style={styles.rationLabel}>Wheat:</Paragraph>
                          <Paragraph style={styles.rationValue}>{token.Wheat} kg</Paragraph>
                        </View>
                        <View style={styles.rationItem}>
                          <Paragraph style={styles.rationLabel}>Sugar:</Paragraph>
                          <Paragraph style={styles.rationValue}>{token.Sugar} kg</Paragraph>
                        </View>
                      </View>

                      {token.Status === 'CLAIMED' && (
                        <View style={styles.claimInfo}>
                          <Paragraph style={styles.claimText}>
                            Claimed at: {token.ClaimedAt}
                          </Paragraph>
                          <Paragraph style={styles.claimText}>
                            Location: {token.ClaimLocation}
                          </Paragraph>
                        </View>
                      )}

                      {token.Status === 'ISSUED' && (
                        <View style={styles.actions}>
                          <Button
                            mode="outlined"
                            onPress={() => handleSurrenderToken(token.TokenID)}
                            color="#9c27b0"
                          >
                            Surrender Token
                          </Button>
                        </View>
                      )}
                    </Card.Content>
                  </Card>
                ))
              )}
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </PaperProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 20,
    backgroundColor: '#1976d2',
    alignItems: 'center',
  },
  title: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  card: {
    margin: 16,
    elevation: 4,
  },
  input: {
    marginVertical: 10,
  },
  button: {
    marginTop: 10,
  },
  beneficiaryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  emptyText: {
    textAlign: 'center',
    color: '#757575',
    padding: 20,
  },
  tokenHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  monthYear: {
    color: '#757575',
    marginBottom: 15,
  },
  rationDetails: {
    backgroundColor: '#f5f5f5',
    padding: 15,
    borderRadius: 8,
    marginVertical: 10,
  },
  rationItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 5,
  },
  rationLabel: {
    fontWeight: '600',
  },
  rationValue: {
    color: '#1976d2',
    fontWeight: 'bold',
  },
  claimInfo: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  claimText: {
    fontSize: 12,
    color: '#757575',
    marginVertical: 2,
  },
  actions: {
    marginTop: 10,
  },
});

