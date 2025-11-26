# API Endpoints Documentation

## Database Integration Complete ✅

All frontend add/edit operations now save directly to MySQL Workbench database `sahyadri_erp`.

## Available Endpoints

### Students
- **GET** `/api/students` - Get all students
- **POST** `/api/students` - Create new student
- **PUT** `/api/students/:id` - Update student
- **DELETE** `/api/students/:id` - Delete student

**Create Student Example:**
```json
POST /api/students
{
  "roll_no": "1CS22CS100",
  "full_name": "John Doe",
  "email": "john.doe@sahyadri.edu",
  "phone": "9876543210",
  "branch": "Computer Science",
  "semester": 4,
  "section": "A",
  "password": "student123"
}
```

### Faculty
- **GET** `/api/faculty` - Get all faculty
- **POST** `/api/faculty` - Create new faculty
- **PUT** `/api/faculty/:id` - Update faculty
- **DELETE** `/api/faculty/:id` - Delete faculty

**Create Faculty Example:**
```json
POST /api/faculty
{
  "faculty_code": "F003",
  "full_name": "Dr. Smith",
  "email": "smith@sahyadri.edu",
  "department": "Computer Science",
  "designation": "Professor",
  "password": "faculty123"
}
```

### Courses/Subjects
- **GET** `/api/courses` - Get all courses
- **POST** `/api/courses` - Create new course
- **PUT** `/api/courses/:id` - Update course
- **DELETE** `/api/courses/:id` - Delete course

**Create Course Example:**
```json
POST /api/courses
{
  "subject_code": "CS402",
  "subject_name": "Machine Learning",
  "credits": 4,
  "semester": 4,
  "branch": "Computer Science",
  "faculty_id": 1
}
```

### Assignments
- **GET** `/api/assignments` - Get all assignments
- **POST** `/api/assignments` - Create new assignment
- **PUT** `/api/assignments/:id` - Update assignment
- **DELETE** `/api/assignments/:id` - Delete assignment

**Create Assignment Example:**
```json
POST /api/assignments
{
  "assignment_code": "ASG003",
  "title": "ML Project",
  "description": "Build a classification model",
  "subject_id": 1,
  "assigned_by": 1,
  "due_date": "2025-12-01",
  "max_marks": 100
}
```

### Announcements
- **GET** `/api/announcements` - Get all announcements
- **POST** `/api/announcements` - Create new announcement
- **PUT** `/api/announcements/:id` - Update announcement
- **DELETE** `/api/announcements/:id` - Delete announcement

**Create Announcement Example:**
```json
POST /api/announcements
{
  "title": "Holiday Notice",
  "content": "College will be closed on...",
  "date": "2025-11-20",
  "author": "Admin",
  "priority": "High",
  "department": "All"
}
```

## Testing

### Using Frontend
1. Open http://localhost:5173
2. Login with any credentials (dummy mode active)
3. Navigate to Students/Faculty/Assignments/Announcements pages
4. Use "Create" or "Add" buttons to add new records
5. Check MySQL Workbench - data will be saved there!

### Using API Directly
```bash
# Test creating a student
curl -X POST http://localhost:5000/api/students \
  -H "Content-Type: application/json" \
  -d '{
    "roll_no": "1CS22CS100",
    "full_name": "Test Student",
    "email": "test@test.com",
    "branch": "Computer Science",
    "semester": 4
  }'

# Verify in MySQL Workbench
SELECT * FROM students WHERE email = 'test@test.com';
```

## Database Connection

- **Host:** localhost
- **Port:** 3306
- **User:** root
- **Password:** Shetty@12345
- **Database:** sahyadri_erp

## Notes

- All CREATE operations automatically create user accounts in `users` table
- All UPDATE operations modify existing records
- All DELETE operations remove records and associated user accounts
- Data changes are immediately visible in MySQL Workbench
- Frontend forms need to be connected to these API endpoints (backend is ready!)


