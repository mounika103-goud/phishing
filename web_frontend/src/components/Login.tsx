import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Lock, User } from 'lucide-react';
import axios from 'axios';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isRegister, setIsRegister] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    try {
      if (isRegister) {
        await axios.post('http://127.0.0.1:8000/api/auth/register/', {
          username, password
        });
        // Auto login after register
        const res = await axios.post('http://127.0.0.1:8000/api/auth/login/', {
          username, password
        });
        localStorage.setItem('ag_access', res.data.access);
        navigate('/dashboard');
      } else {
        const res = await axios.post('http://127.0.0.1:8000/api/auth/login/', {
          username, password
        });
        localStorage.setItem('ag_access', res.data.access);
        navigate('/dashboard');
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || err.response?.data?.username?.[0] || 'Authentication failed. Please try again.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#050505]">
      <div className="glass-panel p-10 max-w-md w-full">
        <div className="flex justify-center mb-6">
          <div className="p-4 bg-ag-cyan/10 rounded-full">
            <Shield className="text-ag-cyan w-12 h-12" />
          </div>
        </div>
        <h2 className="text-3xl font-bold text-center text-white mb-2">Anti-Gravity</h2>
        <p className="text-center text-gray-400 mb-8">{isRegister ? 'Registration Portal' : 'Authentication Portal'}</p>
        
        {error && <div className="bg-red-500/20 border border-red-500 text-red-400 p-3 rounded mb-4 text-sm text-center">{error}</div>}

        <form onSubmit={handleAuth} className="space-y-4">
          <div>
            <label className="block text-gray-400 text-sm mb-1">Username</label>
            <div className="relative">
              <input 
                type="text" 
                className="w-full bg-[#111] border border-gray-700 rounded-lg p-3 text-white focus:border-ag-cyan focus:outline-none transition-colors pr-10"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
              <User className="absolute right-3 top-3 text-gray-500 w-5 h-5" />
            </div>
          </div>
          <div>
            <label className="block text-gray-400 text-sm mb-1">Password</label>
            <div className="relative">
              <input 
                type="password" 
                className="w-full bg-[#111] border border-gray-700 rounded-lg p-3 text-white focus:border-ag-cyan focus:outline-none transition-colors pr-10"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <Lock className="absolute right-3 top-3 text-gray-500 w-5 h-5" />
            </div>
          </div>
          
          <button 
            type="submit" 
            className="w-full bg-ag-cyan text-black font-bold rounded-lg p-3 hover:bg-[#00d6aa] transition-colors mt-6"
          >
            {isRegister ? 'Register Identity' : 'Access Secure Terminal'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button 
            type="button" 
            onClick={() => setIsRegister(!isRegister)}
            className="text-gray-400 hover:text-ag-cyan text-sm transition-colors"
          >
            {isRegister ? 'Already have an identity? Login.' : 'Need identity access? Register.'}
          </button>
        </div>

      </div>
    </div>
  );
}
