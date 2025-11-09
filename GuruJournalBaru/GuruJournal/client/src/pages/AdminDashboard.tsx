import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/lib/auth';
import { adminAPI } from '@/lib/api';
import { kelasList, mapelList, jurusanList } from '@/lib/mockData';
import { LogOut, ChevronDown, X, Loader2 } from 'lucide-react';

interface RegisteredUser {
  nip: string;
  nama: string;
  role: string;
  jurusan: string;
  kelas: string[];
  mapel: string[];
}

export default function AdminDashboard() {
  const [, setLocation] = useLocation();
  const { currentUser, logout } = useAuth();
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    nip: '',
    nama: '',
    role: 'Guru',
    jurusan: '',
    kelas: [] as string[],
    mapel: [] as string[],
    password: '',
  });

  const [registeredUsers, setRegisteredUsers] = useState<RegisteredUser[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingUsers, setIsLoadingUsers] = useState(true);

  // Fetch registered users on mount
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await adminAPI.getUsers();
        setRegisteredUsers(response.users);
      } catch (error) {
        console.error('Failed to fetch users:', error);
        toast({
          title: 'Error',
          description: 'Gagal memuat daftar pengguna',
          variant: 'destructive',
        });
      } finally {
        setIsLoadingUsers(false);
      }
    };

    fetchUsers();
  }, [toast]);

  const handleLogout = () => {
    logout();
    setLocation('/');
  };

  const toggleKelas = (kelas: string) => {
    setFormData(prev => ({
      ...prev,
      kelas: prev.kelas.includes(kelas)
        ? prev.kelas.filter(k => k !== kelas)
        : [...prev.kelas, kelas]
    }));
  };

  const toggleMapel = (mapel: string) => {
    setFormData(prev => ({
      ...prev,
      mapel: prev.mapel.includes(mapel)
        ? prev.mapel.filter(m => m !== mapel)
        : [...prev.mapel, mapel]
    }));
  };

  const removeKelas = (kelas: string) => {
    setFormData(prev => ({
      ...prev,
      kelas: prev.kelas.filter(k => k !== kelas)
    }));
  };

  const removeMapel = (mapel: string) => {
    setFormData(prev => ({
      ...prev,
      mapel: prev.mapel.filter(m => m !== mapel)
    }));
  };

  const handleRegister = async () => {
    if (!formData.nip || !formData.nama || !formData.password) {
      toast({
        title: 'Error',
        description: 'NIP, Nama, dan Password wajib diisi',
        variant: 'destructive',
      });
      return;
    }

    if (formData.role === 'Guru' && (formData.kelas.length === 0 || formData.mapel.length === 0)) {
      toast({
        title: 'Error',
        description: 'Untuk Guru, minimal 1 Kelas dan 1 Mapel wajib dipilih',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await adminAPI.registerUser({
        nip: formData.nip,
        nama: formData.nama,
        role: formData.role,
        jurusan: formData.jurusan,
        kelas: formData.kelas,
        mapel: formData.mapel,
        password: formData.password,
      });

      if (response.success) {
        toast({
          title: 'Berhasil',
          description: response.message || `Akun ${formData.role} berhasil didaftarkan`,
        });

        // Refresh user list
        const usersResponse = await adminAPI.getUsers();
        setRegisteredUsers(usersResponse.users);

        // Reset form
        setFormData({
          nip: '',
          nama: '',
          role: 'Guru',
          jurusan: '',
          kelas: [],
          mapel: [],
          password: '',
        });
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Gagal mendaftarkan pengguna',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-primary" data-testid="text-dashboard-title">
              Dashboard Admin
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
        <Card data-testid="card-registration-form">
          <CardHeader>
            <CardTitle>Formulir Pendaftaran Guru / Kepala Sekolah</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="nip">NIP *</Label>
                <Input
                  id="nip"
                  data-testid="input-nip"
                  placeholder="Nomor Induk Pegawai"
                  value={formData.nip}
                  onChange={(e) => setFormData({ ...formData, nip: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="nama">Nama Lengkap *</Label>
                <Input
                  id="nama"
                  data-testid="input-nama"
                  placeholder="Nama Lengkap"
                  value={formData.nama}
                  onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="role">Role *</Label>
                <Select
                  value={formData.role}
                  onValueChange={(value) => setFormData({ ...formData, role: value })}
                >
                  <SelectTrigger data-testid="select-role">
                    <SelectValue placeholder="Pilih Role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Guru">Guru</SelectItem>
                    <SelectItem value="Kepsek">Kepala Sekolah</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="jurusan">Jurusan (Opsional)</Label>
                <Select
                  value={formData.jurusan}
                  onValueChange={(value) => setFormData({ ...formData, jurusan: value })}
                >
                  <SelectTrigger data-testid="select-jurusan">
                    <SelectValue placeholder="Pilih Jurusan" />
                  </SelectTrigger>
                  <SelectContent>
                    {jurusanList.map((j) => (
                      <SelectItem key={j} value={j}>{j}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {formData.role === 'Guru' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Kelas yang Diampu * (Bisa pilih lebih dari 1)</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full justify-between"
                        data-testid="button-select-kelas"
                      >
                        <span className="text-sm text-muted-foreground">
                          {formData.kelas.length === 0 ? 'Pilih Kelas' : `${formData.kelas.length} kelas dipilih`}
                        </span>
                        <ChevronDown className="h-4 w-4 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-full p-0" align="start">
                      <div className="max-h-64 overflow-y-auto p-4 space-y-2">
                        {kelasList.map((kelas) => (
                          <div key={kelas} className="flex items-center space-x-2">
                            <Checkbox
                              id={`kelas-${kelas}`}
                              checked={formData.kelas.includes(kelas)}
                              onCheckedChange={() => toggleKelas(kelas)}
                              data-testid={`checkbox-kelas-${kelas.replace(/\s/g, '-')}`}
                            />
                            <Label
                              htmlFor={`kelas-${kelas}`}
                              className="text-sm font-normal cursor-pointer flex-1"
                            >
                              {kelas}
                            </Label>
                          </div>
                        ))}
                      </div>
                    </PopoverContent>
                  </Popover>
                  
                  {formData.kelas.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2" data-testid="selected-kelas-badges">
                      {formData.kelas.map((kelas) => (
                        <Badge
                          key={kelas}
                          variant="secondary"
                          className="gap-1"
                          data-testid={`badge-kelas-${kelas.replace(/\s/g, '-')}`}
                        >
                          {kelas}
                          <X
                            className="h-3 w-3 cursor-pointer hover:text-destructive"
                            onClick={() => removeKelas(kelas)}
                            data-testid={`remove-kelas-${kelas.replace(/\s/g, '-')}`}
                          />
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>Mata Pelajaran * (Bisa pilih lebih dari 1)</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full justify-between"
                        data-testid="button-select-mapel"
                      >
                        <span className="text-sm text-muted-foreground">
                          {formData.mapel.length === 0 ? 'Pilih Mapel' : `${formData.mapel.length} mapel dipilih`}
                        </span>
                        <ChevronDown className="h-4 w-4 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-full p-0" align="start">
                      <div className="max-h-64 overflow-y-auto p-4 space-y-2">
                        {mapelList.map((mapel) => (
                          <div key={mapel} className="flex items-center space-x-2">
                            <Checkbox
                              id={`mapel-${mapel}`}
                              checked={formData.mapel.includes(mapel)}
                              onCheckedChange={() => toggleMapel(mapel)}
                              data-testid={`checkbox-mapel-${mapel.replace(/\s/g, '-')}`}
                            />
                            <Label
                              htmlFor={`mapel-${mapel}`}
                              className="text-sm font-normal cursor-pointer flex-1"
                            >
                              {mapel}
                            </Label>
                          </div>
                        ))}
                      </div>
                    </PopoverContent>
                  </Popover>

                  {formData.mapel.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2" data-testid="selected-mapel-badges">
                      {formData.mapel.map((mapel) => (
                        <Badge
                          key={mapel}
                          variant="secondary"
                          className="gap-1"
                          data-testid={`badge-mapel-${mapel.replace(/\s/g, '-')}`}
                        >
                          {mapel}
                          <X
                            className="h-3 w-3 cursor-pointer hover:text-destructive"
                            onClick={() => removeMapel(mapel)}
                            data-testid={`remove-mapel-${mapel.replace(/\s/g, '-')}`}
                          />
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="password">Password *</Label>
              <Input
                id="password"
                type="password"
                data-testid="input-password"
                placeholder="Password untuk login"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              />
            </div>

            <Button
              data-testid="button-register"
              className="w-full"
              onClick={handleRegister}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Mendaftar...
                </>
              ) : (
                'Daftar'
              )}
            </Button>
          </CardContent>
        </Card>

        {(isLoadingUsers || registeredUsers.length > 0) && (
          <Card data-testid="card-registered-users">
            <CardHeader>
              <CardTitle>Akun yang Terdaftar</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoadingUsers ? (
                <div className="flex justify-center items-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-primary" />
                  <span className="ml-2 text-sm text-gray-600">Memuat data...</span>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>NIP</TableHead>
                      <TableHead>Nama</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Jurusan</TableHead>
                      <TableHead>Kelas</TableHead>
                      <TableHead>Mapel</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {registeredUsers.map((user, idx) => (
                      <TableRow key={idx} data-testid={`row-user-${idx}`}>
                        <TableCell>{user.nip}</TableCell>
                        <TableCell>{user.nama}</TableCell>
                        <TableCell>
                          <Badge variant={user.role === 'Guru' ? 'default' : 'secondary'}>
                            {user.role}
                          </Badge>
                        </TableCell>
                        <TableCell>{user.jurusan || '-'}</TableCell>
                        <TableCell>
                          {user.kelas.length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                              {user.kelas.map((k, i) => (
                                <Badge key={i} variant="outline" className="text-xs">
                                  {k}
                                </Badge>
                              ))}
                            </div>
                          ) : '-'}
                        </TableCell>
                        <TableCell>
                          {user.mapel.length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                              {user.mapel.map((m, i) => (
                                <Badge key={i} variant="outline" className="text-xs">
                                  {m}
                                </Badge>
                              ))}
                            </div>
                          ) : '-'}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
