import dotenv from "dotenv";
dotenv.config();

const PORT = Number(process.env.PORT ?? 9000)

import express, { Request, Response, NextFunction } from 'express'
import cors from 'cors'
import proxy from 'express-http-proxy'
import { authenticateJWT } from "./middlewares/authenticateMid";

const FRONTEND_URL = process.env.FRONTEND_URL
const AUTH_SERVICE_URL = process.env.AUTH_SERVICE_URL as string
const COURSE_SERVICE_URL = process.env.COURSE_SERVICE_URL as string
const CAMPUS_SERVICE_URL = process.env.CAMPUS_SERVICE_URL as string


const app = express()
app.get('/health', (_req, res) => res.status(200).json({ status: 'ok' }))
app.use(cors({
  origin: FRONTEND_URL,
  credentials: true
}))
app.use(express.json());



const authServiceProxy = proxy(AUTH_SERVICE_URL)


app.post('/auth/register', (req: Request, res: Response, next: NextFunction) => {
  authServiceProxy(req, res, next)
})
app.post('/auth/login', (req: Request, res: Response, next: NextFunction) => {
  authServiceProxy(req, res, next)
})
app.post('/auth/refresh', (req: Request, res: Response, next: NextFunction) => {
  authServiceProxy(req, res, next)
})
app.get('/auth/google', (req: Request, res: Response, next: NextFunction) => {
  authServiceProxy(req, res, next)
})
app.get('/auth/google/callback', (req: Request, res: Response, next: NextFunction) => {
  authServiceProxy(req, res, next)
})
app.get('/auth/me', authenticateJWT, (req: Request, res: Response, next: NextFunction) => {
  authServiceProxy(req, res, next)
})
app.get('/auth/users', authenticateJWT, (req: Request, res: Response, next: NextFunction) => {
  authServiceProxy(req, res, next)
})



const courseServiceProxy = proxy(COURSE_SERVICE_URL)
app.post('/course/create', authenticateJWT, (req: Request, res: Response, next: NextFunction) => {
  courseServiceProxy(req, res, next)
})
app.get('/course/my', authenticateJWT, (req: Request, res: Response, next: NextFunction) => {
  courseServiceProxy(req, res, next)
})
app.get('/course', authenticateJWT, (req: Request, res: Response, next: NextFunction) => {
  courseServiceProxy(req, res, next)
})





const campusServiceProxy = proxy(CAMPUS_SERVICE_URL)
app.post('/campus', authenticateJWT, (req: Request, res: Response, next: NextFunction) => {
  campusServiceProxy(req, res, next)
})

app.get('/campus/my', authenticateJWT, (req: Request, res: Response, next: NextFunction) => {
  campusServiceProxy(req, res, next)
})
app.get('/campus', authenticateJWT, (req: Request, res: Response, next: NextFunction) => {
  campusServiceProxy(req, res, next)
})
app.patch('/campus/:id', authenticateJWT, (req: Request, res: Response, next: NextFunction) => {
  campusServiceProxy(req, res, next)
})


app.listen(PORT, () => {
  console.log('API Gateway started')
})
