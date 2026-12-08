import { Router } from "express";
import { authenticateUser } from "./authenticate.service";
const router: Router = Router();

router.get("/", async(_req, _res) => {
    console.log("authenticate route /");
    const autho: string | undefined = _req.headers.authorization;

    if (autho) {
        const token : string | null = await authenticateUser (_req.headers.authorization);
        if (token) {
            _res.header('Authorization', `Bearer ${token}`);
            _res.status(200).json({success: true, 
              token: token});
        }
        else {_res.status(401).json("authentication failed")};
    }
    else {_res.status(401).json("authentication failed")};
});


export default router;