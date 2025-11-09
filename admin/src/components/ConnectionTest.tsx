import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export function ConnectionTest() {
  const [connectionStatus, setConnectionStatus] = useState<string>('Testing...');
  const [propertiesCount, setPropertiesCount] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [logs, setLogs] = useState<string[]>([]);

  const addLog = (message: string) => {
    console.log('ConnectionTest:', message);
    setLogs(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  useEffect(() => {
    testConnection();
  }, []);

  const testConnection = async () => {
    try {
      setError(null);
      setLogs([]);
      addLog('Starting connection test...');
      
      // Test basic connection
      setConnectionStatus('Testing Supabase connection...');
      addLog('Testing Supabase client configuration...');
      
      // Test properties table access
      addLog('Attempting to fetch properties...');
      const { data, error, count } = await supabase
        .from('properties')
        .select('*', { count: 'exact' })
        .limit(1);

      if (error) {
        addLog(`Supabase error: ${error.message}`);
        addLog(`Error details: ${JSON.stringify(error)}`);
        setError(`Supabase error: ${error.message}`);
        setConnectionStatus('Connection failed');
      } else {
        addLog('Connection successful!');
        addLog(`Found ${count} total properties`);
        addLog(`Sample data: ${JSON.stringify(data?.[0] || 'No data')}`);
        setConnectionStatus('Connection successful');
        setPropertiesCount(count);
      }
    } catch (err: any) {
      const errorMsg = err?.message || String(err);
      addLog(`Network error: ${errorMsg}`);
      setError(`Network error: ${errorMsg}`);
      setConnectionStatus('Network error');
    }
  };

  return (
    <div className="fixed top-4 right-4 bg-white p-4 rounded-lg shadow-lg border max-w-md max-h-96 overflow-y-auto">
      <h3 className="font-semibold text-sm mb-2">Connection Test</h3>
      <div className="text-xs space-y-1">
        <div>Status: <span className={connectionStatus.includes('successful') ? 'text-green-600' : 'text-red-600'}>{connectionStatus}</span></div>
        {propertiesCount !== null && <div>Properties found: {propertiesCount}</div>}
        {error && <div className="text-red-600 break-words">Error: {error}</div>}
        
        <div className="mt-2 p-2 bg-gray-100 rounded text-xs max-h-32 overflow-y-auto">
          <div className="font-semibold mb-1">Logs:</div>
          {logs.map((log, index) => (
            <div key={index} className="text-xs">{log}</div>
          ))}
        </div>
        
        <button 
          onClick={testConnection}
          className="mt-2 px-2 py-1 bg-blue-500 text-white text-xs rounded hover:bg-blue-600"
        >
          Retry Test
        </button>
      </div>
    </div>
  );
}