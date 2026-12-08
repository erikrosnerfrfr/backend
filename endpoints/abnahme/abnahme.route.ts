import { Router } from "express";
import {isAuthenticated, isAdmin} from "../middleware/middleware";
import { createUser, deleteUser, getAllusers, getUserById, updateUser } from "../users/users.service";
import { UserDocument, User } from "../users/users.model";
import { authenticateupdatedUser } from "../authenticate/authenticate.service";

import bcrypt from 'bcryptjs'
const router: Router = Router();

router.post("/changePassword", isAuthenticated, async (_req, res) => {
   try {

      
      const body = _req.body;
      const oldPassword = body.oldPassword;
      const password = body.password;
         //console.log((_req as any).user.userID);
         //console.log(oldPassword);
      const userID: string = (_req as any).user.userID;
      const currentUserPassword = (_req as any).user.password;

      const userexists: UserDocument | null = await getUserById(userID);
         //console.log(currentUserPassword);
         //console.log(oldPassword);

   console.log("oldpass: " + oldPassword + "   tokenpass: " + currentUserPassword + "    userexistspass: " + userexists?.password)


      if(userexists) {
         const isValid: boolean = await bcrypt.compare(oldPassword, userexists.password);
         if (!isValid) {
            return res.status(400).json("oldpassword != getUserbyID password");
         }

         // if(oldPassword != currentUserPassword) {
         //    return res.status(400).json("oldpassword != tokenpassword");
         // }
         const user: UserDocument | null = await updateUser(userID, _req.body, (_req as any).user);
         
         console.log("update success");
         return res.status(200).json(user);
      }

       else {
            console.log("User not found");
            return res.status(404).json({ok: false});
         }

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

export default router;