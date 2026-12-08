import { Router } from "express";
import { createUser, deleteUser, getAllusers, getUserById, updateUser } from "./users.service";
import {isAuthenticated, isAdmin} from "../middleware/middleware";
import { UserDocument } from "./users.model";
import { createDegreeCourseApplication } from "../degreeCourseApplication/degreeCourseApplication.service";
const router = Router();

router.get("/", isAuthenticated, isAdmin, async (_req, res) => {
    const users: UserDocument[] = await getAllusers();
    return res.status(200).json(users);
});



router.post("/", isAuthenticated, isAdmin, async(_req, res) => {
    try {
        const newUser: UserDocument | undefined = await createUser(_req.body);
        if (newUser) {
            return res.status(201).json(newUser);

        }   else {
                return res.status(409).json(newUser);
            } 

    }   catch (error: any) {
            if(error.message === "no userID" || "no password" || "empty password") {
               return res.status(400).json({Error: error.message})
            }
        }
});



router.get("/:id", isAuthenticated, async (_req, res) => {

    if (_req.params.id != (_req as any).user.userID && !(_req as any).user.isAdministrator) {
        return res.status(403).json("Can not fetch other users as non admin");
    }
    const user: UserDocument | null = await getUserById(_req.params.id);
    if (user) {
        return res.status(200).json(user);
    } else {
        return res.status(404).json(user);
    }
});



router.put("/:id", isAuthenticated, async(_req, res) => {

    try{

        const currentUser: any = (_req as any).user;

        const userexists: UserDocument | null = await getUserById(_req.params.id);
        
        if (userexists) {

            const user: UserDocument | null = await updateUser(_req.params.id, _req.body, currentUser);
            console.log("update success");
            return res.status(200).json(user);
            
        } else {
            console.log("User not found");
            return res.status(404).json({ok: false});}

    } catch(error: any) {

        if (error.message === "Must not update userID") {
            return res.status(400).json({Error: "Must not update userID"});
        }

        if (error.message === "Can not update isAdministrator as non-admin") {
            return res.status(403).json({Error: "Can not update isAdministrator as non-admin"});
        }

        if (error.message === "can not edit other users as non-admin") {
            return res.status(403).json({Error: "can not edit other users as non-admin"});
        }

        if (error.message === "password must not be empty") {
            return res.status(400).json({Error: "password must not be empty"});
        }
    }

});



router.delete("/:id", isAuthenticated, isAdmin, async(_req, res) => {
    try {
        await deleteUser(_req.params.id);
        return res.status(204).json();
    } catch(error: any) {
        return res.status(404).json(error.message);
    }
});

 export default router;