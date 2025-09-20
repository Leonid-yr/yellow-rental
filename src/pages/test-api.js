import { useState } from 'react';
import { api } from '../utils/api';
import { seedBikes } from '../scripts/seedBikes';

export default function TestAPI() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const testGetBikes = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      console.log('🧪 Testing getBikes API...');
      const response = await api.getBikes();
      
      setResult({
        success: response.success,
        count: response.count,
        data: response.data,
        message: response.message
      });

      console.log('✅ API Test Result:', response);
    } catch (err) {
      setError(err.message);
      console.error('❌ API Test Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const seedTestData = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      console.log('🌱 Seeding test data...');
      const response = await seedBikes();
      
      setResult({
        success: response.success,
        count: response.count,
        message: response.success ? 'Test data seeded successfully!' : 'Failed to seed data',
        error: response.error
      });

      console.log('✅ Seed Result:', response);
    } catch (err) {
      setError(err.message);
      console.error('❌ Seed Error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-8 text-center">
            🧪 API Testing Dashboard
          </h1>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <button
              onClick={testGetBikes}
              disabled={loading}
              className="btn-primary text-lg py-4 px-6 disabled:opacity-50"
            >
              {loading ? 'Testing...' : 'Test Get Bikes API'}
            </button>

            <button
              onClick={seedTestData}
              disabled={loading}
              className="btn-secondary text-lg py-4 px-6 disabled:opacity-50"
            >
              {loading ? 'Seeding...' : 'Seed Test Data'}
            </button>
          </div>

          {loading && (
            <div className="text-center py-8">
              <div className="inline-block w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
              <p className="mt-2 text-gray-600">Processing...</p>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <h3 className="text-red-800 font-semibold mb-2">❌ Error</h3>
              <p className="text-red-700">{error}</p>
            </div>
          )}

          {result && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-6">
              <h3 className="text-green-800 font-semibold mb-4 text-lg">
                {result.success ? '✅ Success' : '❌ Failed'}
              </h3>
              
              <div className="space-y-3">
                <p><strong>Message:</strong> {result.message}</p>
                {result.count !== undefined && (
                  <p><strong>Count:</strong> {result.count}</p>
                )}
                {result.error && (
                  <p><strong>Error:</strong> {result.error}</p>
                )}
              </div>

              {result.data && (
                <div className="mt-6">
                  <h4 className="font-semibold text-gray-800 mb-3">Sample Data:</h4>
                  <pre className="bg-gray-100 rounded-lg p-4 overflow-x-auto text-sm">
                    {JSON.stringify(result.data.slice(0, 2), null, 2)}
                  </pre>
                </div>
              )}
            </div>
          )}

          <div className="mt-8 p-4 bg-blue-50 rounded-lg">
            <h3 className="text-blue-800 font-semibold mb-2">📋 Instructions</h3>
            <ol className="text-blue-700 space-y-1 text-sm">
              <li>1. First, click "Seed Test Data" to add sample bikes to Firebase</li>
              <li>2. Then click "Test Get Bikes API" to fetch the data</li>
              <li>3. Check the browser console for detailed logs</li>
              <li>4. Go back to the main page and test the search button</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}

