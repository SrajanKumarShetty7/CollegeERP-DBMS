import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { marksAPI, studentsAPI } from "@/lib/api";

const Exams = () => {
  const [marks, setMarks] = useState<{ [key: string]: number }>({});
  const [loading, setLoading] = useState(true);
  const [students, setStudents] = useState<Array<any>>([]);
  const examId = 1; // Hardcoded exam id for demo; can be dynamic

  const calculateGrade = (mark: number) => {
    if (mark >= 90) return "S";
    if (mark >= 80) return "A";
    if (mark >= 70) return "B";
    if (mark >= 60) return "C";
    if (mark >= 50) return "D";
    if (mark >= 40) return "E";
    return "F";
  };

  const handleMarkChange = (studentId: string, value: string) => {
    const numValue = parseInt(value) || 0;
    setMarks({ ...marks, [studentId]: numValue });
  };

  useEffect(() => {
    const fetchMarks = async () => {
      try {
        const response = await marksAPI.getByExam(examId);
        if (response.data && Array.isArray(response.data)) {
          const marksObj: { [key: string]: number } = {};
          response.data.forEach((markRecord: any) => {
            marksObj[markRecord.student_id] = markRecord.marks_obtained;
          });
          setMarks(marksObj);
        }
      } catch (error) {
        console.error("Failed to fetch marks:", error);
      } finally {
        setLoading(false);
      }
    };

    const fetchStudents = async () => {
      try {
        const response = await studentsAPI.getAll();
        if (response.data && Array.isArray(response.data)) {
          setStudents(response.data);
        }
      } catch (error) {
        console.error("Failed to fetch students:", error);
      }
    };

    fetchMarks();
    fetchStudents();
  }, [examId]);

  const handleSaveMarks = async () => {
    try {
      const marksToSave = Object.entries(marks).map(([studentId, mark]) => ({
        exam_id: examId,
        student_id: Number(studentId),
        marks_obtained: mark,
      }));
      const response = await marksAPI.saveMarks(marksToSave);
      if (response.data && response.data.success) {
        alert("Marks saved successfully.");
      } else {
        alert("Failed to save marks: " + (response.data?.error || "Unknown error"));
      }
    } catch (error: any) {
      console.error("Error saving marks:", error);
      alert("An error occurred while saving marks: " + (error.response?.data?.error || error.message || error));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Exams & Marks</h1>
      </div>

      {/* Exam Info */}
      <Card>
        <CardHeader>
          <CardTitle>Mid-Semester Examination</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Subject</p>
              <p className="font-semibold">Data Structures</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Subject Code</p>
              <p className="font-semibold">21CS32</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Marks</p>
              <p className="font-semibold">100</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Date</p>
              <p className="font-semibold">Dec 5, 2025</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Marks Entry Table */}
      <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Enter Marks</CardTitle>
              <Button onClick={handleSaveMarks}>Save Marks</Button>
            </div>
          </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Roll No</TableHead>
                <TableHead>Student Name</TableHead>
                <TableHead>Branch</TableHead>
                <TableHead className="text-center">Marks (100)</TableHead>
                <TableHead className="text-center">Grade</TableHead>
                <TableHead className="text-center">Status</TableHead>
              </TableRow>
            </TableHeader>
      <TableBody>
        {students.map((student) => {
          const studentMark = marks[student.student_id] || 0;
          const grade = studentMark > 0 ? calculateGrade(studentMark) : "-";
          const status = studentMark >= 40 ? "Pass" : studentMark > 0 ? "Fail" : "-";

          return (
            <TableRow key={student.student_id}>
              <TableCell className="font-medium">{student.roll_no}</TableCell>
              <TableCell>{student.full_name}</TableCell>
              <TableCell>{student.branch}</TableCell>
              <TableCell>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  value={marks[student.student_id] || ""}
                  onChange={(e) => handleMarkChange(student.student_id, e.target.value)}
                  className="w-24 text-center"
                  placeholder="0"
                />
              </TableCell>
              <TableCell className="text-center">
                <span className={`px-3 py-1 rounded-full font-semibold ${
                  grade === "S" || grade === "A" ? "bg-green-500/20 text-green-700" :
                  grade === "B" || grade === "C" ? "bg-blue-500/20 text-blue-700" :
                  grade === "D" || grade === "E" ? "bg-amber-500/20 text-amber-700" :
                  grade === "F" ? "bg-destructive/20 text-destructive" :
                  "bg-muted text-muted-foreground"
                }`}>
                  {grade}
                </span>
              </TableCell>
              <TableCell className="text-center">
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  status === "Pass" ? "bg-green-500/20 text-green-700" :
                  status === "Fail" ? "bg-destructive/20 text-destructive" :
                  "bg-muted text-muted-foreground"
                }`}>
                  {status}
                </span>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Total Students</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{students.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Average Marks</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-secondary">
              {Object.keys(marks).length > 0
                ? Math.round(Object.values(marks).reduce((a, b) => a + b, 0) / Object.keys(marks).length)
                : 0}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Pass Percentage</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">
              {Object.keys(marks).length > 0
                ? Math.round((Object.values(marks).filter(m => m >= 40).length / Object.keys(marks).length) * 100)
                : 0
              }%
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Highest Marks</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">
              {Object.keys(marks).length > 0 ? Math.max(...Object.values(marks)) : 0}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Exams;
