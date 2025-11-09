// Simple test to verify Supabase connection
const SUPABASE_URL = 'https://vrmbtwqpumaxytpgpodr.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZybWJ0d3FwdW1heHl0cGdwb2RyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTk2NzAxNzksImV4cCI6MjA3NTI0NjE3OX0.lWlY0oPfrv48dpQH1xhpZfbBylcR-AfBavSGsWfiqYs';

async function testSupabaseConnection() {
  console.log('Testing Supabase connection...');
  console.log('URL:', SUPABASE_URL);
  console.log('Key exists:', !!SUPABASE_ANON_KEY);

  try {
    // Test basic REST API call
    const response = await fetch(`${SUPABASE_URL}/rest/v1/properties?select=*&limit=1`, {
      method: 'GET',
      headers: {
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=representation'
      }
    });

    console.log('Response status:', response.status);
    console.log('Response headers:', Object.fromEntries(response.headers.entries()));

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Error response:', errorText);
      return;
    }

    const data = await response.json();
    console.log('Success! Data:', data);
  } catch (error) {
    console.error('Network error:', error);
  }
}

// Run the test
testSupabaseConnection();