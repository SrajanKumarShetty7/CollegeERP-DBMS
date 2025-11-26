import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Folder, FileText, Download, Upload, Eye, Plus } from "lucide-react";
import { coursesAPI } from "@/lib/api";

const CourseMaterials = () => {
  const [courses, setCourses] = React.useState([]);
  const [loading, setLoading] = React.useState(true);

  // Get user from localStorage
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  const canAddCourses = user && (user.role === 'admin' || user.role === 'student');

  React.useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await coursesAPI.getAll();
        setCourses(response.data);
      } catch (error) {
        console.error('Failed to fetch courses:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Courses</h1>
        {canAddCourses && (
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Add Course
          </Button>
        )}
      </div>

      {/* Courses */}
      <div>
        <h2 className="text-lg font-semibold mb-4">Available Courses</h2>
        {loading ? (
          <div className="text-center py-8">Loading courses...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {courses.map((course, idx) => (
              <Card key={idx} className="cursor-pointer hover:shadow-lg transition-all hover:border-primary">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="p-3 rounded-lg bg-secondary/10">
                      <Folder className="h-8 w-8 text-secondary" />
                    </div>
                    <div>
                      <CardTitle className="text-base">{course.subject_name}</CardTitle>
                      <p className="text-sm text-muted-foreground">{course.subject_code}</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    {course.first_name ? `${course.first_name} ${course.last_name}` : 'TBA'} • {course.enrolled_count || 0} enrolled
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>



      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Total Courses</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{courses.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Total Courses</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">
              {courses.length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Active Courses</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-secondary">{courses.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Total Enrollments</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">
              {courses.reduce((total, course) => total + (course.enrolled_count || 0), 0)}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default CourseMaterials;
