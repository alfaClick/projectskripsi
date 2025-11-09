import { useState, useEffect } from 'react';
import { useLocation, useParams } from 'wouter';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/lib/auth';
import { guruAPI, jurnalAPI, absensiAPI, Siswa } from '@/lib/api';
import { ArrowLeft, Loader2 } from 'lucide-react';

export default function KelasDetailPage() {
  const [, setLocation] = useLocation();
  const { currentUser } = useAuth();
  const { toast } = useToast();
  const params = useParams();
  const kelas = decodeURIComponent(params.kelas || '');

  const [selectedMapel, setSelectedMapel] = useState('');
  const [materi, setMateri] = useState('');
  const [absensi, setAbsensi] = useState<Record<string, string>>({});
  const [siswaList, setSiswaList] = useState<Siswa[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const mapelList = currentUser?.mapel || [];

  useEffect(() => {
    const fetchSiswa = async () => {
      try {
        const response = await guruAPI.getSiswa(kelas);
        setSiswaList(response.siswa);
      } catch (error) {
        console.error('Failed to fetch siswa:', error);
        toast({
          title: 'Error',
          description: 'Gagal memuat data siswa',
          variant: 'destructive',
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchSiswa();
  }, [kelas, toast]);

  const handleAbsensiChange = (nis: string, status: string) => {
    setAbsensi({ ...absensi, [nis]: status });
  };

  const handleSave = async () => {
    if (!selectedMapel || !materi) {
      toast({
        title: 'Error',
        description: 'Mata pelajaran dan materi harus diisi',
        variant: 'destructive',
      });
      return;
    }

    const absensiComplete = siswaList.every((siswa) => absensi[siswa.nis]);
    if (!absensiComplete) {
      toast({
        title: 'Error',
        description: 'Semua siswa harus diabsen',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const tanggal = new Date().toISOString().split('T')[0];

      // Save jurnal
      await jurnalAPI.create({
        tanggal,
        kelas,
        guru: currentUser?.nama || '',
        mapel: selectedMapel,
        materi,
      });

      // Save absensi
      const absensiData = siswaList.map((siswa) => ({
        nis: siswa.nis,
        nama: siswa.nama,
        status: absensi[siswa.nis] as 'Hadir' | 'Sakit' | 'Izin' | 'Alfa',
      }));

      await absensiAPI.create({
        tanggal,
        kelas,
        guru: currentUser?.nama || '',
        siswa: absensiData,
      });

      toast({
        title: 'Berhasil',
        description: 'Jurnal dan absensi berhasil disimpan',
      });

      // Reset form
      setSelectedMapel('');
      setMateri('');
      setAbsensi({});
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Gagal menyimpan data',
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
            <div>
              <h1 className="text-2xl font-bold text-primary" data-testid="text-class-name">
                Kelas {kelas}
              </h1>
              <p className="text-sm text-gray-600">{currentUser?.nama}</p>
            </div>
            <Button
              data-testid="button-back"
              variant="outline"
              onClick={() => setLocation('/guru')}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Kembali
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6 space-y-6">
        <Card data-testid="card-journal-form">
          <CardHeader>
            <CardTitle>Jurnal Agenda Harian</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="mapel">Mata Pelajaran *</Label>
              <Select
                value={selectedMapel}
                onValueChange={setSelectedMapel}
              >
                <SelectTrigger data-testid="select-mapel">
                  <SelectValue placeholder="Pilih Mata Pelajaran" />
                </SelectTrigger>
                <SelectContent>
                  {mapelList.map((mapel) => (
                    <SelectItem key={mapel} value={mapel}>{mapel}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="materi">Materi yang Dibahas *</Label>
              <Textarea
                id="materi"
                data-testid="input-materi"
                placeholder="Tuliskan materi yang dibahas hari ini..."
                value={materi}
                onChange={(e) => setMateri(e.target.value)}
                rows={4}
              />
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-attendance-table">
          <CardHeader>
            <CardTitle>Absensi Siswa</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center items-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
                <span className="ml-2 text-gray-600">Memuat data siswa...</span>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-16">No</TableHead>
                      <TableHead>NIS</TableHead>
                      <TableHead>Nama Siswa</TableHead>
                      <TableHead>Status Kehadiran</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {siswaList.map((siswa, idx) => (
                      <TableRow key={siswa.nis} data-testid={`row-student-${siswa.nis}`}>
                        <TableCell>{idx + 1}</TableCell>
                        <TableCell>{siswa.nis}</TableCell>
                        <TableCell className="font-medium">{siswa.nama}</TableCell>
                        <TableCell>
                          <RadioGroup
                            value={absensi[siswa.nis] || ''}
                            onValueChange={(value) => handleAbsensiChange(siswa.nis, value)}
                            className="flex gap-4"
                          >
                            <div className="flex items-center gap-2">
                              <RadioGroupItem
                                value="Hadir"
                                id={`hadir-${siswa.nis}`}
                                data-testid={`radio-hadir-${siswa.nis}`}
                              />
                              <Label htmlFor={`hadir-${siswa.nis}`} className="cursor-pointer">
                                Hadir
                              </Label>
                            </div>
                            <div className="flex items-center gap-2">
                              <RadioGroupItem
                                value="Sakit"
                                id={`sakit-${siswa.nis}`}
                                data-testid={`radio-sakit-${siswa.nis}`}
                              />
                              <Label htmlFor={`sakit-${siswa.nis}`} className="cursor-pointer">
                                Sakit
                              </Label>
                            </div>
                            <div className="flex items-center gap-2">
                              <RadioGroupItem
                                value="Izin"
                                id={`izin-${siswa.nis}`}
                                data-testid={`radio-izin-${siswa.nis}`}
                              />
                              <Label htmlFor={`izin-${siswa.nis}`} className="cursor-pointer">
                                Izin
                              </Label>
                            </div>
                            <div className="flex items-center gap-2">
                              <RadioGroupItem
                                value="Alfa"
                                id={`alfa-${siswa.nis}`}
                                data-testid={`radio-alfa-${siswa.nis}`}
                              />
                              <Label htmlFor={`alfa-${siswa.nis}`} className="cursor-pointer">
                                Alfa
                              </Label>
                            </div>
                          </RadioGroup>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        <Button
          data-testid="button-save"
          className="w-full"
          size="lg"
          onClick={handleSave}
          disabled={isSubmitting || isLoading}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Menyimpan...
            </>
          ) : (
            'Simpan Jurnal & Absensi'
          )}
        </Button>
      </div>
    </div>
  );
}
