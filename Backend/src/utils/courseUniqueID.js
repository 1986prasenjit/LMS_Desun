function generateCourseUniqueID(courseName){
    const uniqueNumber = Math.floor(Math.random() * 1000 + 1);

    const uniqueCourseName = `${courseName.slice(0,3)}-${uniqueNumber}`;

    return uniqueCourseName;
}


export  {generateCourseUniqueID};