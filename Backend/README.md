Public / Student

getAllPublishedCourses

getCourseByUniqueName

getCoursesByInstructor




Instructor

createCourse

getInstructorCourses

getInstructorCourseById

updateCourseDetails

updateCourseThumbnail

submitCourseForReview

deleteCourse





Admin

getAllCoursesAdmin

getPendingCourses

reviewCourse (or split into approveCourse and rejectCourse)

unpublishCourse


----------------------------------------------------------------------------------------


# Instructor Application Module (Backend API)

This module handles the complete lifecycle of a user applying to become an **Instructor** and an **Admin** reviewing, approving, or rejecting that application.

---

## How the Flow Works

The controllers do **not** pass data directly to each other or through email. Instead, they communicate through the shared MongoDB database (`InstructorApplication` collection):

1. **User submits an application** → Saved in MongoDB with `status: "pending"`. An email notification is sent to the Admin as an alert.
2. **Admin fetches applications** → Queries MongoDB (optionally filtered by `?status=pending`) to populate the Admin Dashboard.
3. **Admin inspects a single application** → Fetches the full details by `applicationId`.
4. **Admin approves or rejects** → Updates `status` in MongoDB. If `approved`, the user's `role` in the `User` collection is upgraded to `"instructor"`. An email notification is sent back to the applicant.

```text
[User] --POST /apply--> [MongoDB: status="pending"] --email alert--> [Admin]
                                     ^
                                     |
[Admin] <--GET /applications---------+
[Admin] --PATCH /:id/review--> [MongoDB: status="approved"|"rejected"]
                                     |
                           (if approved: User.role = "instructor")
                                     |
                              --email decision--> [User]
```

---

## Required Environment Variables

Make sure the following variables are defined in your `.env` file:

```env
MAILTRAP_HOST=sandbox.smtp.mailtrap.io
MAILTRAP_PORT=2525
MAILTRAP_USERNAME=your_mailtrap_username
MAILTRAP_PASSWORD=your_mailtrap_password
MAILTRAP_SENDEMAIL=noreply@yourapp.com
ADMIN_EMAIL=admin@yourapp.com
```

> **Note:** If `ADMIN_EMAIL` is not set, admin notifications fall back to `MAILTRAP_SENDEMAIL`.

---

## Route Overview

| Method | Endpoint | Auth Middleware | Controller | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/apply` | `verifyJWT` | `requestForInstructorApplication` | Submit a new instructor application |
| `GET` | `/admin/applications` | `verifyJWT`, `verifyAdmin` | `getAllInstructorApplications` | List all applications (with optional status filter) |
| `GET` | `/admin/applications/:applicationId` | `verifyJWT`, `verifyAdmin` | `getInstructorApplicationById` | Fetch a single application by ID |
| `PATCH` | `/admin/applications/:applicationId/review` | `verifyJWT`, `verifyAdmin` | `reviewInstructorApplication` | Approve or reject an application |

---

## API Reference

### 1. Submit Instructor Application
Allows a logged-in user to apply for the instructor role. Prevents duplicate `"pending"` applications from the same user.

* **Endpoint:** `POST /apply`
* **Access:** Authenticated User (`verifyJWT`)

#### Request Body
```json
{
  "bio": "Full-stack developer with 4 years of teaching experience.",
  "expertise": "MERN Stack, TypeScript, System Design",
  "experience": "4 years",
  "portfolioUrl": "[https://johndoe.dev](https://johndoe.dev)"
}
```

#### Success Response (`201 Created`)
```json
{
  "statusCode": 201,
  "data": {
    "_id": "665f1a2b3c4d5e6f7a8b9c0d",
    "user": "665e0f1a2b3c4d5e6f7a8b00",
    "bio": "Full-stack developer with 4 years of teaching experience.",
    "expertise": "MERN Stack, TypeScript, System Design",
    "experience": "4 years",
    "portfolioUrl": "[https://johndoe.dev](https://johndoe.dev)",
    "status": "pending"
  },
  "message": "Application submitted successfully",
  "success": true
}
```

#### Common Errors
* `400 Bad Request` — Missing one or more required fields (`bio`, `expertise`, `experience`, `portfolioUrl`).
* `404 Not Found` — Authenticated user record not found.
* `409 Conflict` — User already has a `"pending"` application.

---

### 2. Get All Instructor Applications
Fetches instructor applications for the Admin Dashboard, sorted newest first (`createdAt: -1`).

* **Endpoint:** `GET /admin/applications`
* **Query Parameters (Optional):**
  * `status` — Filter by `"pending"`, `"approved"`, or `"rejected"` (e.g., `?status=pending`).
* **Access:** Admin Only (`verifyJWT`, `verifyAdmin`)

#### Success Response (`200 OK`)
```json
{
  "statusCode": 200,
  "data": [
    {
      "_id": "665f1a2b3c4d5e6f7a8b9c0d",
      "user": {
        "_id": "665e0f1a2b3c4d5e6f7a8b00",
        "name": "John Doe",
        "email": "john@example.com",
        "role": "student"
      },
      "bio": "Full-stack developer with 4 years of teaching experience.",
      "expertise": "MERN Stack, TypeScript, System Design",
      "experience": "4 years",
      "portfolioUrl": "[https://johndoe.dev](https://johndoe.dev)",
      "status": "pending"
    }
  ],
  "message": "Applications fetched successfully",
  "success": true
}
```

#### Common Errors
* `400 Bad Request` — Invalid `status` query parameter.

---

### 3. Get Single Instructor Application
Fetches the full details of a specific application along with the applicant's `name`, `email`, and current `role`.

* **Endpoint:** `GET /admin/applications/:applicationId`
* **Access:** Admin Only (`verifyJWT`, `verifyAdmin`)

#### Success Response (`200 OK`)
```json
{
  "statusCode": 200,
  "data": {
    "_id": "665f1a2b3c4d5e6f7a8b9c0d",
    "user": {
      "_id": "665e0f1a2b3c4d5e6f7a8b00",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "student"
    },
    "bio": "Full-stack developer with 4 years of teaching experience.",
    "expertise": "MERN Stack, TypeScript, System Design",
    "experience": "4 years",
    "portfolioUrl": "[https://johndoe.dev](https://johndoe.dev)",
    "status": "pending"
  },
  "message": "Application fetched successfully",
  "success": true
}
```

#### Common Errors
* `404 Not Found` — No application exists with the given `applicationId`.

---

### 4. Review Instructor Application (Approve / Reject)
Updates an application's status. If approved, upgrades the applicant's user role to `"instructor"`. Sends an email notification to the applicant with the decision (and optional `rejectionReason`).

* **Endpoint:** `PATCH /admin/applications/:applicationId/review`
* **Access:** Admin Only (`verifyJWT`, `verifyAdmin`)

#### Request Body (Approve)
```json
{
  "status": "approved"
}
```

#### Request Body (Reject)
```json
{
  "status": "rejected",
  "rejectionReason": "Portfolio link is inaccessible. Please update and reapply."
}
```

#### Success Response (`200 OK`)
```json
{
  "statusCode": 200,
  "data": {
    "_id": "665f1a2b3c4d5e6f7a8b9c0d",
    "user": {
      "_id": "665e0f1a2b3c4d5e6f7a8b00",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "student"
    },
    "status": "approved"
  },
  "message": "Application approved successfully",
  "success": true
}
```

#### Common Errors
* `400 Bad Request` — `status` is not `"approved"` or `"rejected"`, or the application has already been reviewed.
* `404 Not Found` — No application exists with the given `applicationId`.

---

## Email Failure Handling

Both `requestForInstructorApplication` and `reviewInstructorApplication` wrap `transporter.sendMail(...)` inside a `try/catch` block. This ensures that if Mailtrap or the SMTP server is temporarily unreachable, the error is logged without rolling back or failing an API response whose database operation already succeeded.

---

## Route Wiring Example

```javascript
import { Router } from "express";
import { verifyJWT, verifyAdmin } from "../middlewares/auth.middleware.js";
import {
    requestForInstructorApplication,
    getAllInstructorApplications,
    getInstructorApplicationById,
    reviewInstructorApplication,
} from "../controllers/instructorApplication.controller.js";

const router = Router();

// User routes
router.post("/apply", verifyJWT, requestForInstructorApplication);

// Admin routes
router.get("/admin/applications", verifyJWT, verifyAdmin, getAllInstructorApplications);
router.get("/admin/applications/:applicationId", verifyJWT, verifyAdmin, getInstructorApplicationById);
router.patch("/admin/applications/:applicationId/review", verifyJWT, verifyAdmin, reviewInstructorApplication);

export default router;
```