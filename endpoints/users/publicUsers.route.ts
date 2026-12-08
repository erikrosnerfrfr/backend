import { Router } from "express";
import { createUser, deleteUser, getAllusers, getUserById, updateUser } from "./users.service";
import { UserDocument} from "./users.model";
const router: Router = Router();

router.get("/", async (_req, res) => {
    const users: UserDocument[] = await getAllusers();
    const publicUsers = users.map(user => user.toObject());
    res.status(200).json(publicUsers);
});

router.post("/", async(_req, res) => {
    try {
        const newUser: UserDocument | undefined = await createUser(_req.body);
        
        if (newUser) {
            const publicNewUser = newUser.toObject();

            return res.status(201).json(publicNewUser);
        }
        else {return res.status(409).json(newUser);
        } 

    }   catch (error: any) {
            if(error.message === "no userID" || "no password" || "empty password") {
               return res.status(400).json({Error: error.message})
            }
        }
});

router.get("/:id", async (_req, res) => {
    const user: UserDocument | null = await getUserById(_req.params.id);
    if (user) {
        const publicUser = user.toObject();
        return res.status(200).json(publicUser);
    } else {
        return res.status(404).json({Error : "No user with given userID"});
    }
});

router.put("/:id", async(_req, res) => {

    try{

    const userexists: UserDocument | null = await getUserById(_req.params.id);

    // Zusatz: Admin holen und mitgeben, damit publicUser pauschal alles dürfen und 
    // users.service nutzen können //
    const admin: UserDocument | null = await getUserById("admin");
    
    if (userexists) {
        
        const user: UserDocument | null = await updateUser(_req.params.id, _req.body, admin);
        const publicUser = user?.toObject();
        console.log("update success");
        return res.status(200).json({publicUser});
        
    }   else {
            console.log("User not found");
            return res.status(404).json({ok: false});
        }

    } catch(err: any) {
        if (err.message === "Must not update userID"){
            return res.status(400).json({Error: "Must not update userID"});
        }

        if (err.message === "password must not be empty") {
            return res.status(400).json({Error: "password must not be empty"});
        }
    }
});



router.delete("/:id", async(_req, res) => {
    try {
        await deleteUser(_req.params.id);
        return res.status(204).json();
    } catch(error: any) {
        return res.status(404).json(error.message);
    }
});


export default router;