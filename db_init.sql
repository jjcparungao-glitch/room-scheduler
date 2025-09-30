PRAGMA foreign_keys = ON;
DROP TABLE IF EXISTS course_sessions;
DROP TABLE IF EXISTS courses;
DROP TABLE IF EXISTS rooms;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK(role IN ('admin','teacher')),
  full_name TEXT
);

CREATE TABLE rooms (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  room_name TEXT NOT NULL,
  branch_name TEXT
);

CREATE TABLE courses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  course_code TEXT,
  course_title TEXT,
  professor_id INTEGER,
  room_id INTEGER,
  start_date DATE,
  end_date DATE,
  days_of_week TEXT,      -- e.g. "Mon,Wed,Fri"
  start_time TEXT,        -- store as 'HH:MM:SS'
  end_time TEXT,          -- store as 'HH:MM:SS'
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (professor_id) REFERENCES users(id),
  FOREIGN KEY (room_id) REFERENCES rooms(id)
);

CREATE TABLE course_sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  course_id INTEGER,
  professor_id INTEGER,
  room_id INTEGER,
  session_date DATE,
  start_time TEXT,
  end_time TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (course_id) REFERENCES courses(id),
  FOREIGN KEY (professor_id) REFERENCES users(id),
  FOREIGN KEY (room_id) REFERENCES rooms(id)
);

CREATE INDEX idx_sessions_room_date ON course_sessions(room_id, session_date);
CREATE INDEX idx_sessions_prof_date ON course_sessions(professor_id, session_date);
