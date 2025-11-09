import { useState } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/lib/auth';
import { GraduationCap } from 'lucide-react';

export default function LoginPage() {
  const [, setLocation] = useLocation();
  const { login } = useAuth();
  const { toast } = useToast();
  const [nip, setNip] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    if (!nip || !password) {
      toast({
        title: 'Error',
        description: 'NIP dan Password harus diisi',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);
    
    const result = await login(nip, password);
    setIsLoading(false);

    if (result.success) {
      toast({
        title: 'Berhasil Login',
        description: 'Selamat datang di E-Jurnal Guru',
      });

      // Redirect based on role from backend response
      // Backend will return user.role
      const storedUser = localStorage.getItem('currentUser');
      if (storedUser) {
        const user = JSON.parse(storedUser);
        if (user.role === 'admin') {
          setLocation('/admin');
        } else if (user.role === 'kepsek') {
          setLocation('/kepsek');
        } else {
          setLocation('/guru');
        }
      }
    } else {
      toast({
        title: 'Login Gagal',
        description: result.message || 'NIP atau Password salah',
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center p-4">
      <Card className="w-full max-w-md" data-testid="card-login">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="bg-primary rounded-full p-4">
              <GraduationCap className="w-12 h-12 text-white" />
            </div>
          </div>
          <CardTitle className="text-3xl" data-testid="text-title">E-Jurnal Guru</CardTitle>
          <CardDescription data-testid="text-subtitle">
            Sistem Absensi & Jurnal Harian
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="nip">NIP (Nomor Induk Pegawai)</Label>
            <Input
              id="nip"
              data-testid="input-nip"
              placeholder="Masukkan NIP"
              value={nip}
              onChange={(e) => setNip(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              data-testid="input-password"
              placeholder="Masukkan Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
            />
          </div>

          <Button
            data-testid="button-login"
            className="w-full"
            onClick={handleLogin}
            disabled={isLoading}
          >
            {isLoading ? 'Loading...' : 'Login'}
          </Button>

          <div className="bg-blue-50 p-4 rounded-md text-sm">
            <p className="font-semibold mb-2">Catatan:</p>
            <p>Gunakan NIP dan Password yang sudah terdaftar di database MySQL</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
