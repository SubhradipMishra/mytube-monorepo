import { NextFunction, Request, Response } from "express";
import { AuthInterface, ErrorStatus } from "./auth.interface";
import jwt from 'jsonwebtoken'
import AuthModel from "./auth.model";

export const AuthGuardMiddleware = async (req: AuthInterface, res: Response, next: NextFunction)=>{
    try {
        const accessToken = Array.isArray(req.headers['x-auth-token']) 
        ? req.headers['x-auth-token'][0] 
        : req.headers['x-auth-token'];

        if(!accessToken)
        {
            const err: ErrorStatus = new Error("Invalid request")
            err.status = 401
            throw err
        }

        const payload: any = await jwt.verify(accessToken, process.env.AUTH_SECRET as string)
        
        req.auth = {
            channelName: payload.channelName,
            fullname: payload.fullname,
            email: payload.email,
            id: payload.id
        }

        next()
    }
    catch(err: any)
    {
        res.status(err.status || 500).json({message: 'Invalid request'})
    }
}

export const ServerGuardMiddleware = async (req: AuthInterface, res: Response, next: NextFunction)=>{
    try {
        const secret = Array.isArray(req.headers['x-server-secret']) 
        ? req.headers['x-server-secret'][0] 
        : req.headers['x-server-secret'];

        console.log(secret)
        if(!secret)
        {
            const err: ErrorStatus = new Error("Invalid request 1")
            err.status = 401
            throw err
        }
        
        if(secret !== process.env.SERVER_SECRET)
        {
            const err: ErrorStatus = new Error("Invalid request 2")
            err.status = 401
            throw err
        }

        const payload = await AuthModel.findById(req.body.id)

        if(!payload)
        {
            const err: ErrorStatus = new Error("Invalid request 3")
            err.status = 401
            throw err
        }

        req.auth = {
            channelName: payload.channelName,
            fullname: payload.fullname,
            email: payload.email,
            id: payload.id
        }

        next()
    }
    catch(err: any)
    {
        res.status(err.status || 500).json({message: 'Invalid request 4'})
    }
}