import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/lib/auth';
import { guruAPI } from '@/lib/api';
import { LogOut, BookOpen, Users, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface KelasWithSiswa {
  nama: string;
  jumlahSiswa: number;
}

export default function GuruDashboard() {
  const [, setLocation] = useLocation();
  const { currentUser, logout } = useAuth();
  const { toast } = useToast();

  const [kelasList, setKelasList] = useState<KelasWithSiswa[]>([]);
  const [mapelList, setMapelList] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!currentUser || currentUser.role !== 'guru') {
        setIsLoading(false);
        return;
      }

      try {
        // Fetch kelas from API
        const kelasResponse = await guruAPI.getKelas(currentUser.nip);
        
        // Fetch siswa count for each kelas
        const kelasWithSiswa = await Promise.all(
          kelasResponse.kelas.map(async (kelas) => {
            try {
              const siswaResponse = await guruAPI.getSiswa(kelas);
              return {
                nama: kelas,
                jumlahSiswa: siswaResponse.siswa.length,
              };
            } catch {
              return { nama: kelas, jumlahSiswa: 0 };
            }
          })
        );

        setKelasList(kelasWithSiswa);
        setMapelList(currentUser.mapel || []);
      } catch (error) {
        console.error('Failed to fetch guru data:', error);
        toast({
          title: 'Error',
          description: 'Gagal memuat data kelas',
          variant: 'destructive',
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [currentUser, toast]);

  const handleLogout = () => {
    logout();
    setLocation('/');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-primary" data-testid="text-dashboard-title">
              Dashboard Guru
            </h1>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600" data-testid="text-user-name">
                {currentUser?.nama}
              </span>
              <Button
                data-testid="button-logout"
                variant="outline"
                size="sm"
                onClick={handleLogout}
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6 space-y-6">
        <Card data-testid="card-teacher-info">
          <CardContent className="pt-6">
            <div className="space-y-3">
              <h2 className="text-xl font-bold text-primary">{currentUser?.nama}</h2>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm text-gray-600">Mata Pelajaran:</span>
                {mapelList.map((mapel, idx) => (
                  <Badge key={idx} variant="secondary">
                    <BookOpen className="w-3 h-3 mr-1" />
                    {mapel}
                  </Badge>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">Kelas yang Diampu:</span>
                <span className="text-sm font-semibold">
                  {kelasList.map(k => k.nama).join(', ')}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <div>
          <h2 className="text-xl font-bold mb-4">Pilih Kelas untuk Mengisi Jurnal & Absensi</h2>
          {isLoading ? (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
              <span className="ml-2 text-gray-600">Memuat data kelas...</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {kelasList.map((kelas) => (
                <Card
                  key={kelas.nama}
                  data-testid={`card-class-${kelas.nama.replace(/\s/g, '-')}`}
                  className="hover-elevate cursor-pointer transition-all"
                  onClick={() => setLocation(`/guru/kelas/${encodeURIComponent(kelas.nama)}`)}
                >
                  <CardHeader>
                    <CardTitle className="text-primary">{kelas.nama}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-gray-600" />
                      <span className="text-sm text-gray-600">Jumlah Siswa:</span>
                      <Badge>{kelas.jumlahSiswa} siswa</Badge>
                    </div>
                    <Button
                      data-testid={`button-open-class-${kelas.nama.replace(/\s/g, '-')}`}
                      className="w-full"
                    >
                      Buka Kelas
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
