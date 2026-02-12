const express = require("express")
const db = require("./db/db");
const app = express()
const port = 3030;

app.use(express.json());
require("./db/db");

app.get("/",(req,res)=>{
    res.send("Hellooo")
})


app.post("/login", (req, res) => {
  console.log(req.body);
  const { email, password } = req.body;

  const query = "SELECT * FROM users WHERE email = ?";

  db.query(query, [email], (err, results) => {
    if (err) {
      return res.status(500).json({ message: "Database error" });
    }

    if (results.length === 0) {
      return res.status(401).json({ message: "User not found" });
    }

    const user = results[0];

    if (user.password !== password) {
      return res.status(401).json({ message: "Invalid password" });
    }

    res.json({
      message: "Login successful",
      role: user.role,
      name: user.name
    });
  });
});
app.post("/users", (req, res) => {
  const { name, email, password, role } = req.body;

  // check if user already exists
  const checkQuery = "SELECT * FROM users WHERE email = ?";

  db.query(checkQuery, [email], (err, result) => {
    if (err) {
      return res.status(500).json({ message: "Database error" });
    }

    if (result.length > 0) {
      return res.status(409).json({ message: "User already exists" });
    }

    // insert new user
    const insertQuery =
      "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)";

    db.query(insertQuery, [name, email, password, role], (err) => {
      if (err) {
        return res.status(500).json({ message: "User creation failed" });
      }

      res.json({ message: "User created successfully" });
    });
  });
});
app.post("/assign-student", (req, res) => {
  const { faculty_id, student_id } = req.body;

  const query =
    "INSERT INTO faculty_students (faculty_id, student_id) VALUES (?, ?)";

  db.query(query, [faculty_id, student_id], (err) => {
    if (err) {
      return res.status(500).json({ message: "Assignment failed" });
    }

    res.json({ message: "Student assigned to faculty successfully" });
  });
});
app.get("/faculty/:facultyId/students", (req, res) => {
  const facultyId = req.params.facultyId;

  const query = `
    SELECT u.id, u.name, u.email
    FROM faculty_students fs
    JOIN users u ON fs.student_id = u.id
    WHERE fs.faculty_id = ?
  `;

  db.query(query, [facultyId], (err, results) => {
    if (err) {
      return res.status(500).json({ message: "Database error" });
    }

    res.json(results);
  });
});
app.post("/marks", (req, res) => {
  const marksData = req.body;   // Expecting array

  const query =
    "INSERT INTO marks (student_id, subject, marks) VALUES ?";

  const values = marksData.map(item => [
    item.student_id,
    item.subject,
    item.marks
  ]);

  db.query(query, [values], (err) => {
    if (err) {
      return res.status(500).json({ message: "Failed to add marks" });
    }

    res.json({ message: "Marks added successfully" });
  });
});

app.listen(port,()=>{
    console.log(`Server listening to the http://localhost:${port}`)
})   