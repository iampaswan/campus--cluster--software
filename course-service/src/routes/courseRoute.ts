import { Router } from "express"

import { createCourseController, getMyCoursesController, getAllCourses } from "../controller/course.controller"



const courseRouter = Router()

courseRouter.post('/create', createCourseController)
courseRouter.get('/my', getMyCoursesController)
courseRouter.get('/course', getAllCourses)



export default courseRouter