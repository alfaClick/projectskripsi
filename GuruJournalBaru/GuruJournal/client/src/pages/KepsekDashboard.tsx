import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/lib/auth';
import { kepsekAPI, adminAPI, Jurnal, Absensi } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import { LogOut, Users, BookOpen, GraduationCap, TrendingUp, Loader2 } from 'lucide-react';

interface Statistics {
  totalGuru: number;
  totalKelas: number;
  totalSiswa: number;
  tingkatKehadiran: number;
}

export default function KepsekDashboard() {
  const [, setLocation] = useLocation();
  const { currentUser, logout } = useAuth();
  const { toast } = useToast();

  const [statistics, setStatistics] = useState<Statistics>({
    totalGuru: 0,
    totalKelas: 0,
    totalSiswa: 0,
    tingkatKehadiran: 0,
  });
  const [jurnalData, setJurnalData] = useState<Jurnal[]>([]);
  const [absensiData, setAbsensiData] = useState<Absensi[]>([]);
  const [teachers, setTeachers] = useState<any[]>([]);
  const [isLoadingStats, setIsLoadingStats] = useState(true);
  const [isLoadingJurnal, setIsLoadingJurnal] = useState(true);
  const [isLoadingAbsensi, setIsLoadingAbsensi] = useState(true);
  const [isLoadingTeachers, setIsLoadingTeachers] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch statistics
        const statsResponse = await kepsekAPI.getStatistics();
        setStatistics(statsResponse);
      } catch (error) {
        console.error('Failed to fetch statistics:', error);
        toast({
          title: 'Error',
          description: 'Gagal memuat statistik',
          variant: 'destructive',
        });
      } finally {
        setIsLoadingStats(false);
      }

      try {
        // Fetch jurnal
        const jurnalResponse = await kepsekAPI.getJurnal();
        setJurnalData(jurnalResponse.jurnal);
      } catch (error) {
        console.error('Failed to fetch jurnal:', error);
      } finally {
        setIsLoadingJurnal(false);
      }

      try {
        // Fetch absensi
        const absensiResponse = await kepsekAPI.getAbsensi();
        setAbsensiData(absensiResponse.absensi);
      } catch (error) {
        console.error('Failed to fetch absensi:', error);
      } finally {
        setIsLoadingAbsensi(false);
      }

      try {
        // Fetch teachers
        const usersResponse = await adminAPI.getUsers();
        setTeachers(usersResponse.users.filter(u => u.role === 'Guru' || u.role === 'guru'));
      } catch (error) {
        console.error('Failed to fetch teachers:', error);
      } finally {
        setIsLoadingTeachers(false);
      }
    };

    fetchData();
  }, [toast]);

  const handleLogout = () => {
    logout();
    setLocation('/');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Hadir': return 'default';
      case 'Sakit': return 'secondary';
      case 'Izin': return 'outline';
      case 'Alfa': return 'destructive';
      default: return 'secondary';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-primary" data-testid="text-dashboard-title">
              Dashboard Kepala Sekolah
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
        {isLoadingStats ? (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card data-testid="card-stat-teachers">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Total Guru</p>
                    <p className="text-3xl font-bold text-primary">{statistics.totalGuru}</p>
                    <p className="text-xs text-gray-500 mt-1">Guru aktif</p>
                  </div>
                  <div className="bg-blue-100 p-3 rounded-full">
                    <Users className="w-6 h-6 text-primary" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card data-testid="card-stat-classes">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Total Kelas</p>
                    <p className="text-3xl font-bold text-primary">{statistics.totalKelas}</p>
                    <p className="text-xs text-gray-500 mt-1">Kelas aktif</p>
                  </div>
                  <div className="bg-blue-100 p-3 rounded-full">
                    <BookOpen className="w-6 h-6 text-primary" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card data-testid="card-stat-students">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Total Siswa</p>
                    <p className="text-3xl font-bold text-primary">{statistics.totalSiswa}</p>
                    <p className="text-xs text-gray-500 mt-1">Siswa terdaftar</p>
                  </div>
                  <div className="bg-blue-100 p-3 rounded-full">
                    <GraduationCap className="w-6 h-6 text-primary" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card data-testid="card-stat-attendance">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Tingkat Kehadiran</p>
                    <p className="text-3xl font-bold text-green-600">{statistics.tingkatKehadiran}%</p>
                    <p className="text-xs text-gray-500 mt-1">Rata-rata bulan ini</p>
                  </div>
                  <div className="bg-green-100 p-3 rounded-full">
                    <TrendingUp className="w-6 h-6 text-green-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        <Card data-testid="card-reports">
          <CardHeader>
            <CardTitle>Laporan & Monitoring</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="jurnal">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="jurnal" data-testid="tab-journal">Jurnal Harian</TabsTrigger>
                <TabsTrigger value="absensi" data-testid="tab-attendance">Absensi Siswa</TabsTrigger>
                <TabsTrigger value="kinerja" data-testid="tab-performance">Kinerja Guru</TabsTrigger>
              </TabsList>

              <TabsContent value="jurnal" className="mt-6">
                {isLoadingJurnal ? (
                  <div className="flex justify-center items-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin text-primary" />
                  </div>
                ) : jurnalData.length === 0 ? (
                  <p className="text-center text-gray-500 py-8">Belum ada data jurnal</p>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Tanggal</TableHead>
                          <TableHead>Guru</TableHead>
                          <TableHead>Kelas</TableHead>
                          <TableHead>Mata Pelajaran</TableHead>
                          <TableHead>Materi</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {jurnalData.map((jurnal) => (
                          <TableRow key={jurnal.id} data-testid={`row-journal-${jurnal.id}`}>
                            <TableCell>{jurnal.tanggal}</TableCell>
                            <TableCell>{jurnal.guru}</TableCell>
                            <TableCell>
                              <Badge>{jurnal.kelas}</Badge>
                            </TableCell>
                            <TableCell>{jurnal.mapel}</TableCell>
                            <TableCell>{jurnal.materi}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="absensi" className="mt-6">
                {isLoadingAbsensi ? (
                  <div className="flex justify-center items-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin text-primary" />
                  </div>
                ) : absensiData.length === 0 ? (
                  <p className="text-center text-gray-500 py-8">Belum ada data absensi</p>
                ) : (
                  <div className="space-y-6">
                    {absensiData.map((absen) => (
                      <div key={absen.id}>
                        <div className="flex items-center gap-2 mb-3">
                          <Badge variant="secondary" className="text-sm px-3 py-1">
                            {absen.kelas}
                          </Badge>
                          <span className="text-sm text-gray-600">
                            {absen.tanggal} - {absen.guru}
                          </span>
                        </div>
                        <div className="overflow-x-auto">
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead>NIS</TableHead>
                                <TableHead>Nama Siswa</TableHead>
                                <TableHead>Status</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {absen.siswa.map((siswa) => (
                                <TableRow key={siswa.nis} data-testid={`row-attendance-${siswa.nis}`}>
                                  <TableCell>{siswa.nis}</TableCell>
                                  <TableCell>{siswa.nama}</TableCell>
                                  <TableCell>
                                    <Badge variant={getStatusColor(siswa.status)}>
                                      {siswa.status}
                                    </Badge>
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="kinerja" className="mt-6">
                {isLoadingTeachers ? (
                  <div className="flex justify-center items-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin text-primary" />
                  </div>
                ) : teachers.length === 0 ? (
                  <p className="text-center text-gray-500 py-8">Belum ada data guru</p>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Nama Guru</TableHead>
                          <TableHead>Kelas Diampu</TableHead>
                          <TableHead>Mata Pelajaran</TableHead>
                          <TableHead>Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {teachers.map((guru, idx) => (
                          <TableRow key={idx} data-testid={`row-teacher-${idx}`}>
                            <TableCell className="font-medium">{guru.nama}</TableCell>
                            <TableCell>
                              <div className="flex flex-wrap gap-1">
                                {guru.kelas?.map((k: string, i: number) => (
                                  <Badge key={i} variant="outline" className="text-xs">
                                    {k}
                                  </Badge>
                                )) || '-'}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex flex-wrap gap-1">
                                {guru.mapel?.map((m: string, i: number) => (
                                  <Badge key={i} variant="outline" className="text-xs">
                                    {m}
                                  </Badge>
                                )) || '-'}
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge>Aktif</Badge>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
