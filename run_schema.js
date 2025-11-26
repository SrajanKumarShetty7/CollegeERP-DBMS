const mysql = require('mysql2');
const fs = require('fs');

const sql = fs.readFileSync('./sahyadri-digital-campus-main/sahyadri_schema.sql', 'utf8');

const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'Shetty@12345',
  multipleStatements: true
});

connection.connect((err) => {
  if (err) {
    console.error('Error connecting to MySQL:', err);
    return;
  }
  console.log('Connected to MySQL');

  connection.query(sql, (err, results) => {
    if (err) {
      console.error('Error executing schema:', err);
      return;
    }
    console.log('Schema executed successfully');
    connection.end();
  });
});
