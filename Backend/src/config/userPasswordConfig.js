import bcrypt from "bcryptjs";


async function hashPassword(password) {
    try {
        const hashedPassword = await bcrypt.hash(password, 10);

        return hashedPassword;

    } catch (error) {
        console.log("Error while hashing the password", error?.message)
    }
}

async function comparePassword(userPassword, dataBasePassword) {
    try {
        const isPasswordCorrect = await bcrypt.compare(userPassword, dataBasePassword);

        return isPasswordCorrect;

    } catch (error) {
        console.log("Error while hashing the password", error?.message)
    }
}


export { hashPassword, comparePassword };