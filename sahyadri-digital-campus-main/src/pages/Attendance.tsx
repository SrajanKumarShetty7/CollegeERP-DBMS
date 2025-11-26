import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Calendar, Table as TableIcon, Save, Loader2 } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { attendanceAPI, studentsAPI, coursesAPI } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

const Attendance = () => {
  const { toast } = useToast();
  const [viewMode, setViewMode] = useState<"table" | "calendar">("table");
  const [selectedSubject, setSelectedSubject] = useState<string>("");
  const [selectedSemester, setSelectedSemester] = useState<string>("4");
  const [selectedBranch, setSelectedBranch] = useState<string>("Computer Science");
  const [selectedSection, setSelectedSection] = useState<string>("A");
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  
  const [students, setStudents] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [stats, setStats] = useState<any>(null);
  
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const facultyId = user.id || 1; // Default to 1 if not available

  // Fetch subjects
  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        const response = await coursesAPI.getAll();
        setSubjects(response.data || []);
        if (response.data && response.data.length > 0 && !selectedSubject) {
          setSelectedSubject(response.data[0].subject_id.toString());
        }
      } catch (error) {
        console.error('Error fetching subjects:', error);
      }
    };
    fetchSubjects();
  }, []);

  // Fetch students based on filters
  useEffect(() => {
    const fetchStudents = async () => {
      if (!selectedSemester || !selectedBranch || !selectedSection) return;
      
      setLoading(true);
      try {
        const response = await attendanceAPI.getStudents(
          selectedSubject,
          parseInt(selectedSemester),
          selectedBranch,
          selectedSection
        );
        const studentsList = response.data || [];
        setStudents(studentsList);
        
        // Initialize attendance records (default to Present)
        const initialRecords: Record<number, string> = {};
        studentsList.forEach((student: any) => {
          initialRecords[student.student_id] = 'Present';
        });
        setAttendanceRecords(initialRecords);
        
        // Load existing attendance for the selected date
        if (selectedSubject && selectedDate) {
          loadExistingAttendance();
        }
      } catch (error: any) {
        console.error('Error fetching students:', error);
        if (!error.isOffline) {
          toast({
            title: "Error",
            description: "Failed to load students. " + (error.response?.data?.error || error.message),
            variant: "destructive",
          });
        }
      } finally {
        setLoading(false);
      }
    };
    fetchStudents();
  }, [selectedSubject, selectedSemester, selectedBranch, selectedSection]);

  // Load existing attendance for the date
  const loadExistingAttendance = async () => {
    if (!selectedSubject || !selectedDate) return;
    
    try {
      const response = await attendanceAPI.getAll(undefined, selectedSubject, selectedDate);
      const existingRecords: Record<number, string> = {};
      (response.data || []).forEach((record: any) => {
        existingRecords[record.student_id] = record.status;
      });
      setAttendanceRecords(prev => ({ ...prev, ...existingRecords }));
    } catch (error) {
      console.error('Error loading existing attendance:', error);
    }
  };

  // Load stats
  useEffect(() => {
    const fetchStats = async () => {
      if (!selectedSubject || !selectedDate) return;
      
      try {
        const response = await attendanceAPI.getStats(parseInt(selectedSubject), undefined, selectedDate, selectedDate);
        setStats(response.data);
      } catch (error) {
        console.error('Error fetching stats:', error);
      }
    };
    fetchStats();
  }, [selectedSubject, selectedDate, attendanceRecords]);

  // Handle attendance status change
  const handleAttendanceChange = (studentId: number, status: string) => {
    setAttendanceRecords(prev => ({
      ...prev,
      [studentId]: status
    }));
  };

  // Save attendance
  const handleSaveAttendance = async () => {
    if (!selectedSubject || !selectedDate || students.length === 0) {
      toast({
        title: "Error",
        description: "Please select subject, date, and ensure students are loaded",
        variant: "destructive",
      });
      return;
    }

    setSaving(true);
    try {
      const attendance_records = students.map((student: any) => ({
        student_id: student.student_id,
        status: attendanceRecords[student.student_id] || 'Present'
      }));

      const response = await attendanceAPI.markAttendance({
        subject_id: parseInt(selectedSubject),
        class_date: selectedDate,
        attendance_records,
        recorded_by: facultyId
      });

      toast({
        title: "Success",
        description: response.data.message || "Attendance saved successfully!",
      });

      // Reload stats
      const statsResponse = await attendanceAPI.getStats(parseInt(selectedSubject), undefined, selectedDate, selectedDate);
      setStats(statsResponse.data);
    } catch (error: any) {
      console.error('Error saving attendance:', error);
      toast({
        title: "Error",
        description: error.response?.data?.error || "Failed to save attendance",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const presentCount = Object.values(attendanceRecords).filter(s => s === 'Present').length;
  const absentCount = Object.values(attendanceRecords).filter(s => s === 'Absent').length;
  const lateCount = Object.values(attendanceRecords).filter(s => s === 'Late').length;
  const totalCount = students.length;
  const attendancePercentage = totalCount > 0 ? ((presentCount / totalCount) * 100).toFixed(1) : '0';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Attendance Management</h1>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <Select value={selectedSubject} onValueChange={setSelectedSubject}>
              <SelectTrigger>
                <SelectValue placeholder="Select Subject" />
              </SelectTrigger>
              <SelectContent className="bg-popover">
                {subjects.map((subject) => (
                  <SelectItem key={subject.subject_id} value={subject.subject_id.toString()}>
                    {subject.subject_name} ({subject.subject_code})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedSemester} onValueChange={setSelectedSemester}>
              <SelectTrigger>
                <SelectValue placeholder="Semester" />
              </SelectTrigger>
              <SelectContent className="bg-popover">
                <SelectItem value="1">Semester 1</SelectItem>
                <SelectItem value="2">Semester 2</SelectItem>
                <SelectItem value="3">Semester 3</SelectItem>
                <SelectItem value="4">Semester 4</SelectItem>
                <SelectItem value="5">Semester 5</SelectItem>
                <SelectItem value="6">Semester 6</SelectItem>
                <SelectItem value="7">Semester 7</SelectItem>
                <SelectItem value="8">Semester 8</SelectItem>
              </SelectContent>
            </Select>

            <Select value={selectedBranch} onValueChange={setSelectedBranch}>
              <SelectTrigger>
                <SelectValue placeholder="Branch" />
              </SelectTrigger>
              <SelectContent className="bg-popover">
                <SelectItem value="Computer Science">Computer Science</SelectItem>
                <SelectItem value="Mechanical">Mechanical</SelectItem>
                <SelectItem value="Electronics">Electronics</SelectItem>
                <SelectItem value="Civil">Civil</SelectItem>
              </SelectContent>
            </Select>

            <Select value={selectedSection} onValueChange={setSelectedSection}>
              <SelectTrigger>
                <SelectValue placeholder="Section" />
              </SelectTrigger>
              <SelectContent className="bg-popover">
                <SelectItem value="A">Section A</SelectItem>
                <SelectItem value="B">Section B</SelectItem>
                <SelectItem value="C">Section C</SelectItem>
              </SelectContent>
            </Select>

            <Input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full"
            />
          </div>
        </CardContent>
      </Card>

      {/* Attendance Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Attendance - {new Date(selectedDate).toLocaleDateString()}</CardTitle>
            <Button 
              onClick={handleSaveAttendance} 
              disabled={saving || loading || students.length === 0}
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Save Attendance
                </>
              )}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
              <span className="ml-2">Loading students...</span>
            </div>
          ) : students.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No students found. Please adjust your filters.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Roll No</TableHead>
                  <TableHead>Student Name</TableHead>
                  <TableHead>Branch</TableHead>
                  <TableHead>Semester</TableHead>
                  <TableHead className="text-center">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {students.map((student) => (
                  <TableRow key={student.student_id}>
                    <TableCell className="font-medium">{student.roll_no}</TableCell>
                    <TableCell>{student.full_name}</TableCell>
                    <TableCell>{student.branch}</TableCell>
                    <TableCell>Sem {student.semester}</TableCell>
                    <TableCell className="text-center">
                      <Select
                        value={attendanceRecords[student.student_id] || 'Present'}
                        onValueChange={(value) => handleAttendanceChange(student.student_id, value)}
                      >
                        <SelectTrigger className="w-32">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Present">Present</SelectItem>
                          <SelectItem value="Absent">Absent</SelectItem>
                          <SelectItem value="Late">Late</SelectItem>
                          <SelectItem value="Excused">Excused</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Today's Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total Students</span>
                <span className="font-semibold">{totalCount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Present</span>
                <span className="font-semibold text-green-600">{presentCount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Absent</span>
                <span className="font-semibold text-destructive">{absentCount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Late</span>
                <span className="font-semibold text-yellow-600">{lateCount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Percentage</span>
                <span className="font-semibold text-primary">{attendancePercentage}%</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Overall Statistics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center">
              <div className="text-4xl font-bold text-secondary mb-2">
                {stats?.attendance_percentage || '0'}%
              </div>
              <p className="text-sm text-muted-foreground">
                {stats?.total_classes || 0} classes recorded
              </p>
              <div className="mt-4 space-y-1 text-sm">
                <div className="flex justify-between">
                  <span>Present:</span>
                  <span className="font-semibold text-green-600">{stats?.present_count || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span>Absent:</span>
                  <span className="font-semibold text-destructive">{stats?.absent_count || 0}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => {
                  const allPresent: Record<number, string> = {};
                  students.forEach((s: any) => {
                    allPresent[s.student_id] = 'Present';
                  });
                  setAttendanceRecords(allPresent);
                }}
              >
                Mark All Present
              </Button>
              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => {
                  const allAbsent: Record<number, string> = {};
                  students.forEach((s: any) => {
                    allAbsent[s.student_id] = 'Absent';
                  });
                  setAttendanceRecords(allAbsent);
                }}
              >
                Mark All Absent
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Attendance;
