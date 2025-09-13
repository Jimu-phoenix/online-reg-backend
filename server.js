const express = require("express");
const mysql = require("mysql");
const cors = require("cors");

const app = express();

// Middleware
app.use(express.json());
app.use(cors());

// MySQL connection
const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "",
    database: "register"
});

// Connect to MySQL
db.connect((err) => {
    if (err) {
        console.error('Error connecting to MySQL:', err);
        return;
    }
    console.log('Connected to MySQL database');
});

// Test route
app.get('/', (req, res) => {
    return res.json("From Back end side");
});

// Get all users
app.get("/students/:class", (req, res) => {
    const {classId} = req.params
    const sql = `SELECT s.first_name, s.last_name, s.reg, a.attended FROM student s JOIN attendance a ON s.reg = a.student WHERE s.class = "${classId}";`;
    db.query(sql, (err, data) => {
        if(err) {
            console.error('Database error:', err);
            return res.status(500).json({ error: 'Database error' });
        }
        return res.json(data);
    });
});

app.get("/location/:yourClass", (req, res) => {
    const { yourClass } = req.params;
    const sql = `SELECT lat, lon FROM class WHERE class_id = "${yourClass}";`;
    db.query(sql, (err, data) => {
        if(err) {
            console.error('Database error:', err);
            return res.status(500).json({ error: 'Database error' });
        }
        return res.json(data);
    });
});

// Add new user
// Add new class (without validation)
const addCallback = (req, res) => {
    const { first_name, last_name, reg } = req.body;

    const sql = "INSERT INTO student (first_name, last_name, reg) VALUES (?, ?, ?)";

    db.query(sql, [first_name, last_name, reg], (err, result) => {
        if (err){
            console.error('Database error:', err);
            return res.status(500).json({error: "Failed to create Student"});
        }

        return res.status(201).json({
            message: "Student Added!",
            class: {
                first_name, 
                last_name, 
                reg
            }
        })
    })
}
app.post("/addStudents", addCallback);

// PUT /students/:reg/attend
app.put('/students/:reg', async (req, res) => {
  try {
    const { reg } = req.params;
    
    // For SQL database:
    const updatedStudent = await db.query(
      `UPDATE attendance SET attended = TRUE WHERE student = "${reg}";`
    );
    
    // For MongoDB:
    // const updatedStudent = await Student.findOneAndUpdate(
    //   { reg },
    //   { attended: 1 },
    //   { new: true }
    // );
    
    // if (!updatedStudent.rows[0]) {
    //   return res.status(404).json({ message: 'Student not found' });
    // }
    
    // res.json(updatedStudent.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.get("/rep", (req, res) => {
    const sql = "SELECT * FROM rep"

    db.query(sql, (err, result) => {
        if(err){
            console.error('Database error:', err);
            return res.status(500).json({ error: 'Failed to Load Login Data' });
        }

        return res.status(201).json(result);
    })
})

app.post("/classes", (req, res) => {
    const { myclass, lat, lon } = req.body;

    const sql = `INSERT INTO class (class_id, lat, lon) VALUES ("${myclass}", "${lat}", "${lon}");`;
    
    db.query(sql, (err, result) => {
        if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ error: 'Failed to create class' });
        }
        
        return res.status(201).json({
            message: 'Class created successfully',
            class: {
                myclass,
                lat,
                lon
            }
        });
    });
});




// Start server
app.listen(3000, () => {
    console.log("Server started on port 3000");
});