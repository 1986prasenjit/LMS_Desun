import { z } from "zod";

const registerUserSchema = z.object({
    userName: z
        .string({ error: "User Name is required" })
        .trim()
        .min(3, "User Name Must be of 3 Characters "),
    email: z
        .string({ error: "Email is required to proceed" })
        .trim()
        .toLowerCase()
        .pipe(z.email({ error: "Please enter a valid Email" })),
    password: z
        .string({ error: "Password is required" })
        .trim()
        .min(8, "Minimum 8 characters is required")

});

const loginUserSchema = z.object({
    email: z
        .string({ error: "Email is required" })
        .trim()
        .toLowerCase()
        .pipe(z.email({ error: "Please enter a Valid Email ID" })),
    password: z
        .string({ error: "Password is required" })
        .trim()
        .min(8, "Minimum 8 characters is required")
})

export { registerUserSchema, loginUserSchema }