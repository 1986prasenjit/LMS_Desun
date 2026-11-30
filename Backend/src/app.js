import express from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";

dotenv.config({
    path: "./.env"
});


const app = express();

app.disable("x-powered-by");
app.use(express.json());
app.use(express.urlencoded({
    extended : true
}));
app.use(cookieParser());

const PORT = process.env.PORT || 8005;

app.listen(PORT, ()=>{
    console.log(`Server at running PORT Number is: ${PORT}`);
})