export function EnvDebug() {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
  const cloudinaryName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
  const cloudinaryPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

  console.log('Environment Variables Debug:');
  console.log('VITE_SUPABASE_URL:', supabaseUrl);
  console.log('VITE_SUPABASE_ANON_KEY exists:', !!supabaseKey);
  console.log('VITE_CLOUDINARY_CLOUD_NAME:', cloudinaryName);
  console.log('VITE_CLOUDINARY_UPLOAD_PRESET:', cloudinaryPreset);
  console.log('All env vars:', import.meta.env);

  return (
    <div style={{ 
      position: 'fixed', 
      top: 0, 
      right: 0, 
      background: 'rgba(0,0,0,0.8)', 
      color: 'white', 
      padding: '10px',
      fontSize: '12px',
      zIndex: 9999,
      maxWidth: '300px'
    }}>
      <h4>Environment Debug</h4>
      <p>Supabase URL: {supabaseUrl || 'NOT SET'}</p>
      <p>Supabase Key: {supabaseKey ? 'SET' : 'NOT SET'}</p>
      <p>Cloudinary Name: {cloudinaryName || 'NOT SET'}</p>
      <p>Cloudinary Preset: {cloudinaryPreset || 'NOT SET'}</p>
    </div>
  );
}