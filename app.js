const http = require("http");
const fs = require("fs");
const path = require("path");
const querystring = require("querystring");
const url = require("url");

const server = http.createServer((req, res) => {

    // Home Page
    if (req.url === "/" && req.method === "GET") {

        const filePath = path.join(__dirname, "views", "index.html");

        fs.readFile(filePath, (err, data) => {
            if (err) {
                res.writeHead(500, { "Content-Type": "text/plain" });
                res.end("Internal Server Error");
            } else {
                res.writeHead(200, { "Content-Type": "text/html" });
                res.end(data);
            }
        });



    }

    // View Students
    else if (req.url === "/students" && req.method === "GET") {

        fs.readFile("students.json", "utf8", (err, data) => {
            if (err) {
                res.writeHead(500, { "Content-Type": "text/plain" });
                res.end("Error reading students data");
            } else {
                res.writeHead(200, { "Content-Type": "application/json" });
                res.end(data);
            }
        });

    }

    // Add Student Page
    else if (req.url === "/add-student" && req.method === "GET") {

        const filePath = path.join(__dirname, "views", "add-student.html");

        fs.readFile(filePath, (err, data) => {
            if (err) {
                res.writeHead(500, { "Content-Type": "text/plain" });
                res.end("Internal Server Error");
            } else {
                res.writeHead(200, { "Content-Type": "text/html" });
                res.end(data);
            }
        });

    }
    else if (req.url === "/add-student" && req.method === "POST") {

    let body = "";

    req.on("data", (chunk) => {
        body += chunk;
    });

    req.on("end", () => {

        const formData = querystring.parse(body);
        if (!formData.name || !formData.age || !formData.course) {
    res.writeHead(400, { "Content-Type": "text/plain" });
    return res.end("All fields are required");
}

fs.readFile("students.json", "utf8", (err, data) => {

    if (err) {
        res.writeHead(500, { "Content-Type": "text/plain" });
        return res.end("Error reading file");
    }

    let students = JSON.parse(data);

    const newStudent = {
        id: students.length + 1,
        name: formData.name,
        age: Number(formData.age),
        course: formData.course
    };

    students.push(newStudent);

    fs.writeFile("students.json", JSON.stringify(students, null, 2), (err) => {

        if (err) {
            res.writeHead(500, { "Content-Type": "text/plain" });
            return res.end("Error saving student");
        }

        res.writeHead(200, { "Content-Type": "text/plain" });
        res.end("Student Added Successfully");

    });

});

    });

}
else if (req.url.startsWith("/student") && req.method === "GET") {

    const parsedUrl = url.parse(req.url, true);
    const id = Number(parsedUrl.query.id);

    fs.readFile("students.json", "utf8", (err, data) => {

        if (err) {
            res.writeHead(500, { "Content-Type": "text/plain" });
            return res.end("Error reading file");
        }

        const students = JSON.parse(data);

        const student = students.find(s => s.id === id);

        if (!student) {
            res.writeHead(404, { "Content-Type": "text/plain" });
            return res.end("Student Not Found");
        }

        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify(student, null, 2));

    });

}
else if (req.url.startsWith("/search") && req.method === "GET") {

    const parsedUrl = url.parse(req.url, true);
    const name = parsedUrl.query.name;

    fs.readFile("students.json", "utf8", (err, data) => {

        if (err) {
            res.writeHead(500, { "Content-Type": "text/plain" });
            return res.end("Error reading file");
        }

        const students = JSON.parse(data);

        const result = students.filter(student =>
            student.name.toLowerCase().includes(name.toLowerCase())
        );

        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify(result, null, 2));

    });

}
else if (req.url.startsWith("/filter") && req.method === "GET") {

    const parsedUrl = url.parse(req.url, true);
    const course = parsedUrl.query.course;

    fs.readFile("students.json", "utf8", (err, data) => {

        if (err) {
            res.writeHead(500, { "Content-Type": "text/plain" });
            return res.end("Error reading file");
        }

        const students = JSON.parse(data);

        const result = students.filter(student =>
            student.course.toLowerCase() === course.toLowerCase()
        );

        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify(result, null, 2));

    });

}
else if (req.url.startsWith("/sort") && req.method === "GET") {

    const parsedUrl = url.parse(req.url, true);
    const field = parsedUrl.query.field;

    fs.readFile("students.json", "utf8", (err, data) => {

        if (err) {
            res.writeHead(500, { "Content-Type": "text/plain" });
            return res.end("Error reading file");
        }

        let students = JSON.parse(data);

        if (field === "name") {
            students.sort((a, b) => a.name.localeCompare(b.name));
        } else if (field === "age") {
            students.sort((a, b) => a.age - b.age);
        } else {
            res.writeHead(400, { "Content-Type": "text/plain" });
            return res.end("Invalid sort field");
        }

        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify(students, null, 2));

    });

}
else if (req.url.startsWith("/delete-student") && req.method === "GET") {

    const parsedUrl = url.parse(req.url, true);
    const id = Number(parsedUrl.query.id);

    fs.readFile("students.json", "utf8", (err, data) => {

        if (err) {
            res.writeHead(500, { "Content-Type": "text/plain" });
            return res.end("Error reading file");
        }

        let students = JSON.parse(data);

        const index = students.findIndex(student => student.id === id);

        if (index === -1) {
            res.writeHead(404, { "Content-Type": "text/plain" });
            return res.end("Student Not Found");
        }

        students.splice(index, 1);

        fs.writeFile("students.json", JSON.stringify(students, null, 2), (err) => {

            if (err) {
                res.writeHead(500, { "Content-Type": "text/plain" });
                return res.end("Error deleting student");
            }

            res.writeHead(200, { "Content-Type": "text/plain" });
            res.end("Student Deleted Successfully");

        });

    });

}
else if (req.url === "/update-student" && req.method === "POST") {

    let body = "";

    req.on("data", (chunk) => {
        body += chunk;
    });

    req.on("end", () => {

        const formData = querystring.parse(body);

        fs.readFile("students.json", "utf8", (err, data) => {

            if (err) {
                res.writeHead(500, { "Content-Type": "text/plain" });
                return res.end("Error reading file");
            }

            let students = JSON.parse(data);

            const index = students.findIndex(student => student.id === Number(formData.id));

            if (index === -1) {
                res.writeHead(404, { "Content-Type": "text/plain" });
                return res.end("Student Not Found");
            }

            students[index].name = formData.name;
            students[index].age = Number(formData.age);
            students[index].course = formData.course;

            fs.writeFile("students.json", JSON.stringify(students, null, 2), (err) => {

                if (err) {
                    res.writeHead(500, { "Content-Type": "text/plain" });
                    return res.end("Error updating student");
                }

                res.writeHead(200, { "Content-Type": "text/plain" });
                res.end("Student Updated Successfully");

            });

        });

    });

}
else if (req.url === "/count" && req.method === "GET") {

    fs.readFile("students.json", "utf8", (err, data) => {

        if (err) {
            res.writeHead(500, { "Content-Type": "text/plain" });
            return res.end("Error reading file");
        }

        const students = JSON.parse(data);

        res.writeHead(200, { "Content-Type": "text/plain" });
        res.end("Total Students: " + students.length);

    });

}
else if (req.url === "/backup" && req.method === "GET") {

    fs.readFile("students.json", "utf8", (err, data) => {

        if (err) {
            res.writeHead(500, { "Content-Type": "text/plain" });
            return res.end("Error reading file");
        }

        fs.writeFile("students_backup.json", data, (err) => {

            if (err) {
                res.writeHead(500, { "Content-Type": "text/plain" });
                return res.end("Error creating backup");
            }

            res.writeHead(200, { "Content-Type": "text/plain" });
            res.end("Backup Created Successfully");

        });

    });

}
else if (req.url === "/report" && req.method === "GET") {

    fs.readFile("students.json", "utf8", (err, data) => {

        if (err) {
            res.writeHead(500, { "Content-Type": "text/plain" });
            return res.end("Error reading students file");
        }

        const students = JSON.parse(data);

        let report = "========== STUDENT REPORT ==========\n\n";
        report += "Total Students: " + students.length + "\n\n";

        students.forEach((student) => {
            report += "ID     : " + student.id + "\n";
            report += "Name   : " + student.name + "\n";
            report += "Age    : " + student.age + "\n";
            report += "Course : " + student.course + "\n";
            report += "-----------------------------\n";
        });

        fs.writeFile("student_report.txt", report, (err) => {

            if (err) {
                res.writeHead(500, { "Content-Type": "text/plain" });
                return res.end("Error generating report");
            }

            res.writeHead(200, { "Content-Type": "text/plain" });
            res.end("Student Report Generated Successfully");

        });

    });

}
else if (
    (req.url === "/students" && req.method !== "GET") ||
    (req.url === "/add-student" &&
        req.method !== "GET" &&
        req.method !== "POST") ||
    (req.url === "/count" && req.method !== "GET") ||
    (req.url === "/backup" && req.method !== "GET") ||
    (req.url === "/report" && req.method !== "GET")
) {

    res.writeHead(405, { "Content-Type": "text/plain" });
    res.end("405 - Method Not Allowed");

}
else if (req.url === "/update-student" && req.method === "POST") {

    let body = "";

    req.on("data", (chunk) => {
        body += chunk;
    });

    req.on("end", () => {

        const formData = querystring.parse(body);

        fs.readFile("students.json", "utf8", (err, data) => {

            if (err) {
                res.writeHead(500, { "Content-Type": "text/plain" });
                return res.end("Error reading file");
            }

            let students = JSON.parse(data);

            const student = students.find(s => s.id === Number(formData.id));

            if (!student) {
                res.writeHead(404, { "Content-Type": "text/plain" });
                return res.end("Student Not Found");
            }

            student.name = formData.name;
            student.age = Number(formData.age);
            student.course = formData.course;

            fs.writeFile("students.json", JSON.stringify(students, null, 2), (err) => {

                if (err) {
                    res.writeHead(500, { "Content-Type": "text/plain" });
                    return res.end("Error updating student");
                }

                res.writeHead(200, { "Content-Type": "text/plain" });
                res.end("Student Updated Successfully");

            });

        });

    });

}
else if (req.url === "/update-student" && req.method === "GET") {

    const filePath = path.join(__dirname, "views", "update-student.html");

    fs.readFile(filePath, (err, data) => {

        if (err) {
            res.writeHead(500, { "Content-Type": "text/plain" });
            res.end("Internal Server Error");
        } else {
            res.writeHead(200, { "Content-Type": "text/html" });
            res.end(data);
        }

    });

}

    // Page Not Found
    else {

        const filePath = path.join(__dirname, "views", "404.html");

        fs.readFile(filePath, (err, data) => {
            if (err) {
                res.writeHead(404, { "Content-Type": "text/plain" });
                res.end("404 - Page Not Found");
            } else {
                res.writeHead(404, { "Content-Type": "text/html" });
                res.end(data);
            }
        });

    }

});

server.listen(3000, () => {
    console.log("Server is running at http://localhost:3000");
});