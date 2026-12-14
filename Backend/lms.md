# LMS Backend Reference: Course & Instructor Workflows

This document summarizes the controller architecture, role-upgrade workflow, Mongoose models, and controller implementations for the **Course** and **Instructor Application** modules.

---

## 1. Course Controllers Roadmap

Organize your `Course` controllers by **user role** to keep permissions and responsibilities clean.

### Public / Student Controllers
*Expose only courses where `statusOfTheCourse === "published"`.*
* **`getAllPublishedCourses`**: Paginated list of published courses with search (`title`), filters (`language`, `difficultyLevel`, price range), and sorting (`averageRating`, `coursePrice`, `createdAt`).
* **`getCourseByUniqueName`**: Fetch a single published course for its landing page (populate `instructor` with safe fields like `name` and `avatar`).
* **`getCoursesByInstructor`**: Fetch all **published** courses by a specific instructor using `req.params.instructorId` (e.g., `GET /courses/instructor/:instructorId`).

### Instructor Controllers
*Require authentication, `instructor` role, and ownership check (`course.instructor.equals(req.user._id)`).*
* **`createCourse`**: Creates a course in `draft` status with `instructor: req.user._id`.
* **`getInstructorCourses`**: Returns **all** courses (`draft`, `pending`, `published`, `rejected`) belonging to the logged-in instructor (`req.user._id`) for their dashboard.
* **`getInstructorCourseById`**: Fetch a single course owned by the instructor (including private fields like `rejectionReason`).
* **`updateCourseDetails`**: Updates editable fields (`title`, `description`, `coursePrice`, `difficultyLevel`, `language`, `prerequisite`, `validityDates`). Never allow modifying `statusOfTheCourse`, `courseVerification`, or `averageRating` here.
* **`updateCourseThumbnail`**: Uploads/replaces `thumbnailUrl` (Multer + Cloudinary/S3) and removes the old asset.
* **`submitCourseForReview`**: Transitions `statusOfTheCourse` from `draft` or `rejected` to `pending`, validates required assets, and clears any previous `rejectionReason`.
* **`deleteCourse`**: Hard-delete only if `draft` with zero enrollments; otherwise archive/unpublish.

### Admin Controllers
*Require authentication and `admin` role.*
* **`getAllCoursesAdmin`**: View all courses across the platform with status filters.
* **`getPendingCourses`**: Lists all courses where `statusOfTheCourse === "pending"` for the moderation queue.
* **`reviewCourse`** *(or split into `approveCourse` & `rejectCourse`)*: Approves (publishes) or rejects (with `rejectionReason`) a pending course.
* **`unpublishCourse`**: Takes down a live course if it violates platform policies.

---

## 2. Key Fixes for `createCourse`

When writing `createCourse`, keep these four production details in mind:
1. **Allow free courses (`coursePrice: 0`):** `!coursePrice` is `true` for `0`. Check `coursePrice === undefined || coursePrice === null` instead.
2. **Attach `instructor`:** Always save `instructor: req.user._id` during `Course.create()`.
3. **Single DB write:** Generate `courseUniqueName` *before* calling `Course.create()` instead of saving twice.
4. **Correct HTTP status codes:** Use `409 Conflict` for duplicate resources and `500` if `Course.create()` unexpectedly fails.

---

## 3. Course Controllers Code

### `createCourse` (Instructor) & `reviewCourse` (Admin)

```javascript
import mongoose from "mongoose";
import { Course } from "../models/course.model.js";
import { ApiError } from "../utils/apiError.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import generateCourseUniqueID from "../utils/courseUniqueID.js";

const createCourse = asyncHandler(async (req, res) => {
    const {
        title,
        description,
        coursePrice,
        language,
        difficultyLevel,
        validityDates,
        prerequisite,
    } = req.body;

    // 1. Validate required fields (explicitly allow coursePrice === 0 for free courses)
    if (
        !title?.trim() ||
        !description?.trim() ||
        !language?.trim() ||
        coursePrice === undefined ||
        coursePrice === null
    ) {
        throw new ApiError(400, "Title, description, price, and language are required");
    }

    const numericPrice = Number(coursePrice);
    if (Number.isNaN(numericPrice) || numericPrice < 0) {
        throw new ApiError(400, "Course price must be a valid non-negative number");
    }

    // 2. Check if this instructor already created a course with the same title
    const isCourseAlreadyCreated = await Course.exists({
        title: title.trim(),
        instructor: req.user._id,
    });

    if (isCourseAlreadyCreated) {
        throw new ApiError(409, "You already have a course with this title");
    }

    // 3. Generate unique name BEFORE creating so we only hit the DB once
    const courseUniqueName = generateCourseUniqueID(title.trim());

    const newCreatedCourse = await Course.create({
        title: title.trim(),
        courseUniqueName,
        description: description.trim(),
        coursePrice: numericPrice,
        language: language.trim(),
        instructor: req.user._id,
        ...(difficultyLevel && { difficultyLevel }),
        ...(validityDates && { validityDates }),
        ...(prerequisite && { prerequisite: prerequisite.trim() }),
    });

    if (!newCreatedCourse) {
        throw new ApiError(500, "Failed to create course");
    }

    return res
        .status(201)
        .json(new ApiResponse(201, newCreatedCourse, "Course created successfully"));
});

const reviewCourse = asyncHandler(async (req, res) => {
    const { courseId } = req.params;
    const { action, rejectionReason } = req.body;

    if (!mongoose.isValidObjectId(courseId)) {
        throw new ApiError(400, "Invalid course ID");
    }

    if (!["approve", "reject"].includes(action)) {
        throw new ApiError(400, "Action must be either 'approve' or 'reject'");
    }

    const course = await Course.findById(courseId);

    if (!course) {
        throw new ApiError(404, "Course not found");
    }

    // Only courses submitted for review should be moderated
    if (course.statusOfTheCourse !== "pending") {
        throw new ApiError(
            400,
            `Cannot review a course with status '${course.statusOfTheCourse}'. Course must be 'pending'.`
        );
    }

    if (action === "approve") {
        course.statusOfTheCourse = "published";
        course.courseVerification = true;
        course.publishedAt = new Date();
        course.rejectionReason = undefined;
    } else {
        if (!rejectionReason?.trim()) {
            throw new ApiError(400, "A rejection reason is required when rejecting a course");
        }
        course.statusOfTheCourse = "rejected";
        course.courseVerification = false;
        course.rejectionReason = rejectionReason.trim();
    }

    await course.save();

    const message =
        action === "approve"
            ? "Course approved and published successfully"
            : "Course rejected successfully";

    return res.status(200).json(new ApiResponse(200, course, message));
});

export { createCourse, reviewCourse };
```

---

## 4. Instructor Application & Role Upgrade Flow

Everyone registers with `role: "user"` by default. To become an `instructor` before uploading courses:

1. **Register:** User signs up with `role: "user"`.
2. **Apply (`applyForInstructor`):** User submits the "Become an Instructor" form → creates an `InstructorApplication` with `status: "pending"` → sends an email notification to the Admin.
3. **Check Status (`getMyInstructorApplicationStatus`):** User can view whether their application is `pending`, `approved`, or `rejected` (with `rejectionReason`).
4. **Admin Queue (`getPendingInstructorApplications`):** Admin fetches all `pending` applications.
5. **Admin Review (`reviewInstructorApplication`):**
   * **Approve:** Updates application `status` to `"approved"`, updates `User.role` to `"instructor"`, and emails the user.
   * **Reject:** Requires `rejectionReason`, sets application `status` to `"rejected"`, keeps `User.role` as `"user"`, and emails the user with the reason.
6. **Upload Courses:** Once `role === "instructor"`, role-check middleware grants access to `createCourse` and other instructor routes.

---

## 5. Instructor Application Model

### `models/instructorApplication.model.js`

```javascript
import { Schema, model } from "mongoose";

const instructorApplicationSchema = new Schema(
    {
        user: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        bio: {
            type: String,
            required: true,
            trim: true,
        },
        expertise: {
            type: String,
            required: true,
            trim: true,
        },
        experience: {
            type: String,
            required: true,
            trim: true,
        },
        portfolioUrl: {
            type: String,
            trim: true,
        },
        status: {
            type: String,
            enum: ["pending", "approved", "rejected"],
            default: "pending",
        },
        rejectionReason: {
            type: String,
            trim: true,
        },
        reviewedBy: {
            type: Schema.Types.ObjectId,
            ref: "User",
        },
        reviewedAt: {
            type: Date,
        },
    },
    { timestamps: true }
);

const InstructorApplication = model("InstructorApplication", instructorApplicationSchema);

export { InstructorApplication };
```

---

## 6. Instructor Application Controllers

### `applyForInstructor` (User) & `reviewInstructorApplication` (Admin)

```javascript
import mongoose from "mongoose";
import { InstructorApplication } from "../models/instructorApplication.model.js";
import { User } from "../models/user.model.js";
import { ApiError } from "../utils/apiError.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
// import { sendEmail } from "../utils/sendEmail.js";

const applyForInstructor = asyncHandler(async (req, res) => {
    const { bio, expertise, experience, portfolioUrl } = req.body;

    if (req.user.role === "instructor" || req.user.role === "admin") {
        throw new ApiError(400, "You already have instructor or admin privileges");
    }

    if (!bio?.trim() || !expertise?.trim() || !experience?.trim()) {
        throw new ApiError(400, "Bio, expertise, and experience are required");
    }

    const existingPendingApplication = await InstructorApplication.exists({
        user: req.user._id,
        status: "pending",
    });

    if (existingPendingApplication) {
        throw new ApiError(409, "You already have a pending instructor application");
    }

    const application = await InstructorApplication.create({
        user: req.user._id,
        bio: bio.trim(),
        expertise: expertise.trim(),
        experience: experience.trim(),
        ...(portfolioUrl?.trim() && { portfolioUrl: portfolioUrl.trim() }),
    });

    if (!application) {
        throw new ApiError(500, "Failed to submit instructor application");
    }

    // TODO: Notify admin via email (e.g., Nodemailer)
    // await sendEmail({ to: process.env.ADMIN_EMAIL, subject: "New Instructor Application", ... });

    return res
        .status(201)
        .json(new ApiResponse(201, application, "Instructor application submitted successfully"));
});

const reviewInstructorApplication = asyncHandler(async (req, res) => {
    const { applicationId } = req.params;
    const { action, rejectionReason } = req.body;

    if (!mongoose.isValidObjectId(applicationId)) {
        throw new ApiError(400, "Invalid application ID");
    }

    if (!["approve", "reject"].includes(action)) {
        throw new ApiError(400, "Action must be either 'approve' or 'reject'");
    }

    const application = await InstructorApplication.findById(applicationId).populate(
        "user",
        "email name role"
    );

    if (!application) {
        throw new ApiError(404, "Instructor application not found");
    }

    if (application.status !== "pending") {
        throw new ApiError(
            400,
            `Application is already '${application.status}' and cannot be reviewed again`
        );
    }

    if (action === "approve") {
        application.status = "approved";
        application.rejectionReason = undefined;
        application.reviewedBy = req.user._id;
        application.reviewedAt = new Date();
        await application.save();

        await User.findByIdAndUpdate(application.user._id, {
            role: "instructor",
        });

        // TODO: Send approval email to application.user.email
    } else {
        if (!rejectionReason?.trim()) {
            throw new ApiError(400, "A rejection reason is required when rejecting an application");
        }

        application.status = "rejected";
        application.rejectionReason = rejectionReason.trim();
        application.reviewedBy = req.user._id;
        application.reviewedAt = new Date();
        await application.save();

        // TODO: Send rejection email with rejectionReason to application.user.email
    }

    const message =
        action === "approve"
            ? "Instructor application approved and user role updated"
            : "Instructor application rejected";

    return res.status(200).json(new ApiResponse(200, application, message));
});

export { applyForInstructor, reviewInstructorApplication };
```