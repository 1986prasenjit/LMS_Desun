import express from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import connectDB from "./config/connectDB.js";

//User Routes
import authRouter from "./routes/user.route.js";

//Course Routes
import courseRouter from "./routes/course.route.js";

//Instructor Routes
import instructorRouter from "./routes/instructor.routes.js"

dotenv.config({
    path: "./.env"
});


const app = express();

app.disable("x-powered-by");

app.use(express.json());

app.use(express.urlencoded({
    extended: true
}));

app.use(cookieParser());

const PORT = process.env.PORT || 8005;

//User Routes
app.use("/api/v1/user", authRouter);

//Course Routes
app.use("/api/v1/course", courseRouter);

//Instructor Routes
app.use("/api/v1/instructor", instructorRouter)

connectDB().catch((error) => {
    console.log("Error while connecting to Data Base", error)
})

app.listen(PORT, () => {
    console.log(`Server at running PORT Number is: ${PORT}`);
})
