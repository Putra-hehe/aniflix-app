import React, { useState } from 'react';
import { Mail, Facebook } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { toast } from 'sonner';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: 'login' | 'register';
  onSwitchMode: () => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({
  isOpen,
  onClose,
  mode,
  onSwitchMode,
}) => {
  const { handleLogin, handleRegister, handleGoogleLogin, handleFacebookLogin, isLoading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [errors, setErrors] = useState({ email: '', password: '', general: '' });

  // Reset errors saat mode berubah atau modal ditutup
  const resetForm = () => {
    setEmail('');
    setPassword('');
    setDisplayName('');
    setErrors({ email: '', password: '', general: '' });
  };

  // Handler untuk switch mode
  const handleSwitchModeClick = () => {
    resetForm();
    onSwitchMode();
  };

  // Handler untuk close modal
  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({ email: '', password: '', general: '' });
    
    try {
      if (mode === 'login') {
        await handleLogin(email, password);
        toast.success('Login berhasil! Selamat datang kembali.');
        handleClose();
      } else {
        // Validasi untuk register
        if (!displayName.trim()) {
          setErrors(prev => ({ ...prev, general: 'Nama lengkap harus diisi' }));
          return;
        }
        if (password.length < 6) {
          setErrors(prev => ({ ...prev, password: 'Password minimal 6 karakter' }));
          return;
        }
        
        await handleRegister(email, password, displayName);
        toast.success('Registrasi berhasil! Akun Anda telah dibuat.');
        handleClose();
      }
    } catch (error: any) {
      console.error('Auth error:', error);
      
      // Handle specific error codes
      const errorMessage = error.message || error.toString();
      
      if (errorMessage.includes('EMAIL_NOT_FOUND')) {
        setErrors(prev => ({ 
          ...prev, 
          general: 'Email belum terdaftar. Silakan daftar terlebih dahulu.' 
        }));
        toast.error('Email belum terdaftar', {
          description: 'Silakan daftar akun baru terlebih dahulu',
          action: {
            label: 'Daftar',
            onClick: handleSwitchModeClick,
          },
        });
      } else if (errorMessage.includes('INVALID_PASSWORD')) {
        setErrors(prev => ({ 
          ...prev, 
          password: 'Password salah' 
        }));
        toast.error('Password salah', {
          description: 'Silakan periksa kembali password Anda',
        });
      } else if (errorMessage.includes('EMAIL_ALREADY_EXISTS')) {
        setErrors(prev => ({ 
          ...prev, 
          email: 'Email sudah terdaftar' 
        }));
        toast.error('Email sudah terdaftar', {
          description: 'Silakan login dengan akun yang sudah ada',
          action: {
            label: 'Login',
            onClick: handleSwitchModeClick,
          },
        });
      } else if (errorMessage.includes('PASSWORD_TOO_SHORT')) {
        setErrors(prev => ({ 
          ...prev, 
          password: 'Password minimal 6 karakter' 
        }));
        toast.error('Password terlalu pendek', {
          description: 'Password harus minimal 6 karakter',
        });
      } else {
        setErrors(prev => ({ 
          ...prev, 
          general: mode === 'login' ? 'Login gagal. Silakan coba lagi.' : 'Registrasi gagal. Silakan coba lagi.' 
        }));
        toast.error(mode === 'login' ? 'Login gagal' : 'Registrasi gagal');
      }
    }
  };

  const handleSocialLogin = async (provider: 'google' | 'facebook') => {
    try {
      if (provider === 'google') {
        await handleGoogleLogin();
      } else {
        await handleFacebookLogin();
      }
      toast.success('Login berhasil!');
      handleClose();
    } catch (error) {
      toast.error('Login gagal', {
        description: 'Terjadi kesalahan saat login dengan ' + provider,
      });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="bg-black/95 border-gray-800 text-white max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl">
            {mode === 'login' ? 'Login' : 'Daftar Akun Baru'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          {errors.general && (
            <div className="bg-red-900/30 border border-red-700 text-red-200 px-4 py-3 rounded text-sm">
              {errors.general}
            </div>
          )}

          {mode === 'register' && (
            <div>
              <label className="block mb-2 text-sm">Nama Lengkap</label>
              <Input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Masukkan nama lengkap"
                className="bg-gray-900 border-gray-700 text-white"
                required
              />
            </div>
          )}

          <div>
            <label className="block mb-2 text-sm">Email</label>
            <Input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setErrors(prev => ({ ...prev, email: '' }));
              }}
              placeholder="Masukkan email"
              className={`bg-gray-900 border-gray-700 text-white ${
                errors.email ? 'border-red-500' : ''
              }`}
              required
            />
            {errors.email && (
              <p className="text-red-400 text-xs mt-1">{errors.email}</p>
            )}
          </div>

          <div>
            <label className="block mb-2 text-sm">Password</label>
            <Input
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setErrors(prev => ({ ...prev, password: '' }));
              }}
              placeholder="Masukkan password"
              className={`bg-gray-900 border-gray-700 text-white ${
                errors.password ? 'border-red-500' : ''
              }`}
              required
              minLength={mode === 'register' ? 6 : undefined}
            />
            {errors.password && (
              <p className="text-red-400 text-xs mt-1">{errors.password}</p>
            )}
            {mode === 'register' && !errors.password && (
              <p className="text-gray-400 text-xs mt-1">Minimal 6 karakter</p>
            )}
          </div>

          <Button
            type="submit"
            className="w-full bg-[#E50914] hover:bg-[#c11119] text-white"
            disabled={isLoading}
          >
            {isLoading ? 'Memproses...' : mode === 'login' ? 'Login' : 'Daftar'}
          </Button>
        </form>

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-700"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-black/95 text-gray-400">Atau lanjutkan dengan</span>
          </div>
        </div>

        <div className="space-y-3">
          <Button
            type="button"
            onClick={() => handleSocialLogin('google')}
            className="w-full bg-white hover:bg-gray-100 text-black"
            disabled={isLoading}
          >
            <Mail className="w-4 h-4 mr-2" />
            Google
          </Button>

          <Button
            type="button"
            onClick={() => handleSocialLogin('facebook')}
            className="w-full bg-[#1877F2] hover:bg-[#166FE5] text-white"
            disabled={isLoading}
          >
            <Facebook className="w-4 h-4 mr-2" />
            Facebook
          </Button>
        </div>

        <div className="text-center mt-6 text-sm">
          <span className="text-gray-400">
            {mode === 'login' ? 'Belum punya akun?' : 'Sudah punya akun?'}
          </span>{' '}
          <button
            type="button"
            onClick={handleSwitchModeClick}
            className="text-[#E50914] hover:underline"
          >
            {mode === 'login' ? 'Daftar sekarang' : 'Login'}
          </button>
        </div>

        <p className="text-xs text-gray-500 text-center mt-4">
          Dengan login, Anda menyetujui syarat dan ketentuan kami. Platform ini tidak dimaksudkan untuk mengumpulkan data pribadi atau informasi sensitif.
        </p>
      </DialogContent>
    </Dialog>
  );
};