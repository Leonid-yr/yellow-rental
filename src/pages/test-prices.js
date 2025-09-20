import { useState } from 'react';
import { api } from '../utils/api';
import { addPricesToScooters } from '../utils/priceMatcher';
import { calculateScooterPrice, formatPrice, roundToFifty } from '../utils/priceCalculator';

export default function TestPrices() {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);

  const testPriceMatching = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('🧪 Testing price matching...');
      
      const [bikesResponse, pricesResponse] = await Promise.all([
        api.getBikes(),
        api.getBikesPrices()
      ]);
      
      if (bikesResponse.success && pricesResponse.success) {
        console.log('📊 Bikes data:', bikesResponse.data);
        console.log('💰 Prices data:', pricesResponse.data);
        
        // Берем первые 3 скутера для тестирования
        const testScooters = bikesResponse.data.slice(0, 3);
        const scootersWithPrices = addPricesToScooters(testScooters, pricesResponse.data);
        
        setResults({
          scooters: scootersWithPrices,
          pricesCount: pricesResponse.data.length,
          bikesCount: bikesResponse.data.length
        });
        
        console.log('✅ Test results:', scootersWithPrices);
      } else {
        setError('Failed to fetch data');
      }
    } catch (err) {
      setError(err.message);
      console.error('❌ Test error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h1>🧪 Test Price Matching</h1>
      
      <button 
        onClick={testPriceMatching}
        disabled={loading}
        style={{
          padding: '10px 20px',
          fontSize: '16px',
          backgroundColor: loading ? '#ccc' : '#007bff',
          color: 'white',
          border: 'none',
          borderRadius: '5px',
          cursor: loading ? 'not-allowed' : 'pointer'
        }}
      >
        {loading ? 'Testing...' : 'Test Price Matching'}
      </button>
      
      {error && (
        <div style={{ 
          marginTop: '20px', 
          padding: '10px', 
          backgroundColor: '#f8d7da', 
          color: '#721c24',
          borderRadius: '5px'
        }}>
          <strong>Error:</strong> {error}
        </div>
      )}
      
      {results && (
        <div style={{ marginTop: '20px' }}>
          <h2>📊 Results</h2>
          <p><strong>Bikes loaded:</strong> {results.bikesCount}</p>
          <p><strong>Prices loaded:</strong> {results.pricesCount}</p>
          
          <h3>🛵 Scooters with Prices:</h3>
          {results.scooters.map((scooter, index) => (
            <div key={index} style={{ 
              marginBottom: '20px', 
              padding: '15px', 
              border: '1px solid #ddd', 
              borderRadius: '5px',
              backgroundColor: '#f9f9f9'
            }}>
              <h4>{scooter.addBike?.name || `${scooter.addBike?.brand} ${scooter.addBike?.model}`}</h4>
              <p><strong>Brand:</strong> {scooter.addBike?.brand}</p>
              <p><strong>Model:</strong> {scooter.addBike?.model}</p>
              <p><strong>Year:</strong> {scooter.addBike?.year}</p>
              <p><strong>Price Data:</strong> {scooter.priceData ? '✅ Found' : '❌ Not found'}</p>
              {scooter.priceData && (
                <div style={{ marginLeft: '20px' }}>
                  <p><strong>Price Model:</strong> {scooter.priceData.addReservation?.model}</p>
                  <p><strong>Price per day:</strong> {scooter.priceData.addReservation?.priceday} THB</p>
                  <p><strong>Price per week:</strong> {scooter.priceData.addReservation?.priceweek} THB</p>
                  <p><strong>Price per month:</strong> {scooter.priceData.addReservation?.pricemonth} THB</p>
                  
                  <div style={{ marginTop: '10px', padding: '10px', backgroundColor: '#e8f5e8', borderRadius: '5px' }}>
                    <h5>Price Calculations (rounded to 50):</h5>
                    <p><strong>1 day:</strong> {formatPrice(calculateScooterPrice(scooter.priceData, 1))}</p>
                    <p><strong>3 days:</strong> {formatPrice(calculateScooterPrice(scooter.priceData, 3))}</p>
                    <p><strong>7 days:</strong> {formatPrice(calculateScooterPrice(scooter.priceData, 7))}</p>
                    <p><strong>14 days:</strong> {formatPrice(calculateScooterPrice(scooter.priceData, 14))}</p>
                    <p><strong>30 days:</strong> {formatPrice(calculateScooterPrice(scooter.priceData, 30))}</p>
                    
                    <div style={{ marginTop: '10px', padding: '8px', backgroundColor: '#f0f9ff', borderRadius: '3px' }}>
                      <h6>Rounding Examples:</h6>
                      <p><strong>Original: 275 → Rounded: {roundToFifty(275)}</strong></p>
                      <p><strong>Original: 225 → Rounded: {roundToFifty(225)}</strong></p>
                      <p><strong>Original: 300 → Rounded: {roundToFifty(300)}</strong></p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
