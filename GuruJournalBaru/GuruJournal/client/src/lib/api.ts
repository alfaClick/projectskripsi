// API Configuration
// Use relative path since frontend and backend are served on the same port (5000)
const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

// Helper function untuk handle API calls
async function apiCall<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const config: RequestInit = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    credentials: 'include',
  };

  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers = {
      ...config.headers,
      'Authorization': `Bearer ${token}`,
    };
  }

  try {
    const response = await fetch(url, config);
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Network error' }));
      throw new Error(error.message || `HTTP ${response.status}`);
    }

    // Handle 204 No Content responses
    if (response.status === 204) {
      return {} as T;
    }

    return await response.json();
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
}

// ========== Authentication APIs ==========

export interface LoginRequest {
  nip: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  user: {
    nip: string;
    nama: string;
    role: 'admin' | 'guru' | 'kepsek';
    jurusan?: string;
    kelas?: string[];
    mapel?: string[];
  };
  token?: string;
  message?: string;
}

export const authAPI = {
  login: (data: LoginRequest) =>
    apiCall<LoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};

// ========== Admin APIs ==========

export interface RegisterUserRequest {
  nip: string;
  nama: string;
  role: string;
  jurusan: string;
  kelas: string[];
  mapel: string[];
  password: string;
}

export interface RegisterUserResponse {
  success: boolean;
  message: string;
}

export interface GetUsersResponse {
  users: Array<{
    nip: string;
    nama: string;
    role: string;
    jurusan: string;
    kelas: string[];
    mapel: string[];
  }>;
}

export const adminAPI = {
  registerUser: (data: RegisterUserRequest) =>
    apiCall<RegisterUserResponse>('/admin/register', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  
  getUsers: () =>
    apiCall<GetUsersResponse>('/admin/users', {
      method: 'GET',
    }),
};

// ========== Guru APIs ==========

export interface GetKelasResponse {
  kelas: string[];
}

export interface Siswa {
  nis: string;
  nama: string;
  kelas: string;
}

export interface GetSiswaResponse {
  siswa: Siswa[];
}

export const guruAPI = {
  getKelas: (guruNip: string) =>
    apiCall<GetKelasResponse>(`/guru/kelas/${guruNip}`, {
      method: 'GET',
    }),
  
  getSiswa: (namaKelas: string) =>
    apiCall<GetSiswaResponse>(`/guru/siswa/${encodeURIComponent(namaKelas)}`, {
      method: 'GET',
    }),
};

// ========== Jurnal APIs ==========

export interface CreateJurnalRequest {
  tanggal: string;
  kelas: string;
  guru: string;
  mapel: string;
  materi: string;
}

export interface CreateJurnalResponse {
  success: boolean;
  id: string;
  message?: string;
}

export interface Jurnal {
  id: string;
  tanggal: string;
  kelas: string;
  guru: string;
  mapel: string;
  materi: string;
}

export interface GetJurnalResponse {
  jurnal: Jurnal[];
}

export const jurnalAPI = {
  create: (data: CreateJurnalRequest) =>
    apiCall<CreateJurnalResponse>('/jurnal', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  
  getAll: () =>
    apiCall<GetJurnalResponse>('/jurnal', {
      method: 'GET',
    }),
};

// ========== Absensi APIs ==========

export interface CreateAbsensiRequest {
  tanggal: string;
  kelas: string;
  guru: string;
  siswa: Array<{
    nis: string;
    nama: string;
    status: 'Hadir' | 'Sakit' | 'Izin' | 'Alfa';
  }>;
}

export interface CreateAbsensiResponse {
  success: boolean;
  id: string;
  message?: string;
}

export interface Absensi {
  id: string;
  tanggal: string;
  kelas: string;
  guru: string;
  siswa: Array<{
    nis: string;
    nama: string;
    status: 'Hadir' | 'Sakit' | 'Izin' | 'Alfa';
  }>;
}

export interface GetAbsensiResponse {
  absensi: Absensi[];
}

export const absensiAPI = {
  create: (data: CreateAbsensiRequest) =>
    apiCall<CreateAbsensiResponse>('/absensi', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  
  getAll: () =>
    apiCall<GetAbsensiResponse>('/absensi', {
      method: 'GET',
    }),
};

// ========== Kepsek APIs ==========

export interface GetStatisticsResponse {
  totalGuru: number;
  totalKelas: number;
  totalSiswa: number;
  tingkatKehadiran: number;
}

export const kepsekAPI = {
  getStatistics: () =>
    apiCall<GetStatisticsResponse>('/kepsek/statistics', {
      method: 'GET',
    }),
  
  getJurnal: () => jurnalAPI.getAll(),
  getAbsensi: () => absensiAPI.getAll(),
};
