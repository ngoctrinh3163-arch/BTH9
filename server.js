const express = require("express");
const session = require("express-session");

const authRoutes = require("./routes/authRoutes");
const studentRoutes = require("./routes/studentRoutes");

const logger = require("./middleware/logger");
const errorHandler = require("./middleware/errorHandler");

const app = express();

app.use(express.json());

// =====================
// SESSION
// =====================
app.use(session({
    secret: "secret-key",
    resave: false,
    saveUninitialized: true
}));

// =====================
// LOGGER
// =====================
app.use(logger);

// =====================
// HOME
// =====================
app.get("/", (req, res) => {
    res.json({
        message: "Server OK 🚀",
        guide: {
            login: "POST /login",
            students: "GET /students (cần login)",
            sync: "GET /heavy-sync",
            async: "GET /heavy-async"
        }
    });
});

// =====================
// HEAVY SYNC (BLOCKING)
// =====================
app.get("/heavy-sync", (req, res) => {
    console.log("Start SYNC");

    let sum = 0;
    for (let i = 0; i < 1e8; i++) { // giảm nếu máy yếu
        sum += i;
    }

    console.log("End SYNC");

    res.json({
        message: "SYNC done",
        sum
    });
});

// =====================
// HEAVY ASYNC (NON-BLOCKING)
// =====================
app.get("/heavy-async", (req, res) => {
    console.log("Start ASYNC");

    setTimeout(() => {
        console.log("End ASYNC");

        res.json({
            message: "ASYNC done"
        });
    }, 3000);
});

// =====================
// ROUTES
// =====================
app.use("/", authRoutes);
app.use("/students", studentRoutes);

// =====================
// ERROR HANDLER
// =====================
app.use(errorHandler);

// =====================
app.listen(3000, () => {
    console.log("http://localhost:3000");
});