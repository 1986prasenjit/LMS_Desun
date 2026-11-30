import mongoose from "mongoose";

import dotenv from 'dotenv';

dotenv.config({
    path: "./.env"
})


async function connectDB(retries = 5, delay = 2000) {
    try {

        const DB_Host = await mongoose.connect(process.env.MONGODB_URI);

        console.log(`Data Base Connected Successfully ${DB_Host.connection.host}`)

    } catch (error) {

        if (retries === 0) {
            console.log("Exhausted Retries, Exiting.....", error?.message);

            process.exit(1);
        }

        console.log(`Retrying connection is ${delay / 1000} seconds....`);

        setTimeout(() => connectDB(retries - 1, delay), delay);


    }
}

export default connectDB;