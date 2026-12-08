import { Request, Response, NextFunction } from 'express';
import *  as jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();

export function isAuthenticated(req: Request, res: Response, next: NextFunction) {
    const auth: string | undefined = req.headers.authorization;
    const jwtsecret: string = process.env.JWTSECRET || "secret123";
    
    //////////////////////////////

    if (!auth) {
        res.statusCode = 401;
        res.setHeader('WWW-Authenticate', 'Basic realm="Secure Area"');
        return res.json({ message: 'Missing Authorization Header Gib die daten' });
    }

    const token: string = auth.split(' ')[1];

    jwt.verify(token, jwtsecret, (err: any, user: any) => {
        
        if (err) {
            return res.status(401).json({ Error: "Token invalid or expired" }); 
        }
        
        (req as any).user = user;
    
    next();
    });
}

export function isAdmin(req: Request, res: Response, next: NextFunction) {
    console.log("Aufruf von isAdmin");
    const isAdmin: boolean = (req as any).user.isAdministrator;
    console.log(isAdmin);
    if (!isAdmin) {
        return res.status(403).json({ Error: "Can't use this route without admin rights" });
    }
    next();
}


export interface JwtPayload {
    userID: string;
    isAdministrator: boolean;
}

export interface AuthRequest extends Request {
    user?: JwtPayload;
}