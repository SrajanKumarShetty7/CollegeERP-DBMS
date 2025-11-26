import axios from 'axios';

let API_BASE_URL: string = (import.meta as any).env?.VITE_API_BASE_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const marksAPI = {
  getByExam: (examId: number) => api.get(`/marks`, { params: { exam_id: examId } }),
  saveMarks: (marksData: any) => api.post(`/marks`, marksData),
};


// Request interceptor to add auth token if available
api.interceptors.request.use((config) => {
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  if (user && user.token) {
    config.headers.Authorization = `Bearer ${user.token}`;
  }
  return config;
});

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle connection refused errors gracefully (backend not running)
    if (error.code === 'ECONNREFUSED' || error.message?.includes('Network Error') || !error.response) {
      console.warn('Backend API is not available. Running in frontend-only mode.');
      // Return a rejected promise with a special flag so components can handle it
      return Promise.reject({ ...error, isOffline: true });
    }
    
    if (error.response?.status === 401) {
      localStorage.removeItem('user');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (credentials: { email: string; password: string; role: string }) =>
    api.post('/login', credentials),
  updateProfile: (profileData: { name: string; password: string }) =>
    api.put('/profile', profileData),
};

export const coursesAPI = {
  getAll: () => api.get('/courses'),
  create: (courseData: any) => api.post('/courses', courseData),
  update: (id: number, courseData: any) => api.put(`/courses/${id}`, courseData),
  delete: (id: number) => api.delete(`/courses/${id}`),
};

export const dashboardAPI = {
  getStats: () => api.get('/dashboard/stats'),
};

export const announcementsAPI = {
  getAll: () => api.get('/announcements'),
  create: (announcementData: any) => api.post('/announcements', announcementData),
  update: (id: number, announcementData: any) => api.put(`/announcements/${id}`, announcementData),
  delete: (id: number) => api.delete(`/announcements/${id}`),
};

export const assignmentsAPI = {
  getAll: (studentId?: string) => api.get('/assignments', { params: { student_id: studentId } }),
  create: (assignmentData: any) => api.post('/assignments', assignmentData),
  update: (id: number, assignmentData: any) => api.put(`/assignments/${id}`, assignmentData),
  delete: (id: number) => api.delete(`/assignments/${id}`),
};

export const marksAPI = {
  getByExam: (examId: number) => api.get(`/marks`, { params: { exam_id: examId } }),
  saveMarks: (marksData: any) => api.post(`/marks`, marksData),
};

export const attendanceAPI = {
  getAll: (studentId?: string, subjectId?: string, classDate?: string) =>
    api.get('/attendance', { params: { student_id: studentId, subject_id: subjectId, class_date: classDate } }),
  getStudents: (subjectId?: string, semester?: number, branch?: string, section?: string) =>
    api.get('/attendance/students', { params: { subject_id: subjectId, semester, branch, section } }),
  markAttendance: (attendanceData: { subject_id: number; class_date: string; attendance_records: Array<{ student_id: number; status: string }>; recorded_by: number }) =>
    api.post('/attendance/mark', attendanceData),
  getStats: (subjectId?: number, studentId?: number, startDate?: string, endDate?: string) =>
    api.get('/attendance/stats', { params: { subject_id: subjectId, student_id: studentId, start_date: startDate, end_date: endDate } }),
};

export const studentsAPI = {
  getAll: () => api.get('/students'),
  create: (studentData: any) => api.post('/students', studentData),
  update: (id: number, studentData: any) => api.put(`/students/${id}`, studentData),
  delete: (id: number) => api.delete(`/students/${id}`),
};

export const facultyAPI = {
  getAll: () => api.get('/faculty'),
  create: (facultyData: any) => api.post('/faculty', facultyData),
  update: (id: number, facultyData: any) => api.put(`/faculty/${id}`, facultyData),
  delete: (id: number) => api.delete(`/faculty/${id}`),
};

export default api;
