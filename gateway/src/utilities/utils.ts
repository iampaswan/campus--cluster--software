import jwt from 'jsonwebtoken'
import dotenv from 'dotenv'
dotenv.config()

const publicKey = process.env.JWT_PUBLIC_KEY!.replace(/\\n/g, '\n');
export const verifyToken = (token: string) => {
   return jwt.verify(token, publicKey, { algorithms: ["RS256"] })
}
