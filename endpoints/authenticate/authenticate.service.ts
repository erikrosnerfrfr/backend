import { User, UserDocument } from '../users/users.model';
import { IUser } from '../users/users.model';
import { getUserById } from '../users/users.service';
import dotenv from "dotenv";
import bcrypt from 'bcryptjs'
import * as jwt from 'jsonwebtoken';
dotenv.config();


export async function authenticateUser(header: string | undefined) : Promise<string | null> {

    if (!header || !(header.startsWith("Basic"))) {
        throw new Error ("no basic authentication");
    }

    const encoded: string = header.split(' ')[1];
    const decoded: string = Buffer.from(encoded, 'base64').toString('utf8');
    const [userID, password] : string[] = decoded.split(':');

    console.log(userID);
    console.log(password);

    const user = await verifyUser(userID, password);
    if(user ==null) {return null;}

    console.log("klappt alles");

    const payload = {userID: user.userID, isAdministrator: user.isAdministrator, password: password}
    const jwtSecret: string =  process.env.JWTSECRET || "secret123";

    const token: string = jwt.sign(payload, jwtSecret, {expiresIn: '1000s'});
    return token;
}

export async function authenticateupdatedUser(userID: string, password: string) : Promise<string | null> {

    

    console.log(userID);
    console.log(password);

    const user = await verifyUser(userID, password);
    if(user ==null) {return null;}

    console.log("klappt alles");

    const payload = {userID: user.userID, isAdministrator: user.isAdministrator, password: password}
    const jwtSecret: string =  process.env.JWTSECRET || "secret123";

    const token: string = jwt.sign(payload, jwtSecret, {expiresIn: '1000s'});
    return token;
}

export async function verifyUser(userID: string, password: string) {
        const user = await getUserById(userID);

        if (!user) {
            return null;
        }
        
        const isValid: boolean = await bcrypt.compare(password, user.password);
        if (!isValid) {
            return null;
        }

        return user;
}



export async function createDefaultAdmin() : Promise<void>{
    const userExists: UserDocument | null = await User.findOne({userID: "admin"});

    if(!userExists) {
        const userData: IUser= {
            userID: "admin",
            password: "123",
            firstName: "",
            lastName: "",
            isAdministrator: true
        }
        const defaultAdmin: UserDocument = await User.create(userData);
        await defaultAdmin.save();
        console.log("admin 123 newly created");
    }
}