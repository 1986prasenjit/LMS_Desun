import express from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import connectDB from "./config/connectDB.js";
import authRouter from "./routes/user.route.js";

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


app.use("/api/v1/user", authRouter);

connectDB().catch((error) => {
    console.log("Error while connecting to Data Base", error)
})

app.listen(PORT, () => {
    console.log(`Server at running PORT Number is: ${PORT}`);
})
