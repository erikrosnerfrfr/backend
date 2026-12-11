import { Router } from "express";
import { createDegreeCourseApplication, getAllDegreeCourseApplications, getMyApplications, updateDegreeCourseApplication, deleteApplication, IDegreeCourseApplicationWithCourse } from "./degreeCourseApplication.service";
import {isAuthenticated, isAdmin} from "../middleware/middleware";
import { IDegreeCourseApplication } from "./degreeCourseApplication.model";

const router: Router = Router();

router.get("/", isAuthenticated, isAdmin, async (_req, res) => {
    const targetID = _req.query;
    const {applicantUserID, degreeCourseID} = _req.query;
    console.log(applicantUserID);
    console.log(degreeCourseID);
    
    console.log(targetID);
    const applications: IDegreeCourseApplicationWithCourse[] = await getAllDegreeCourseApplications(targetID);
    return res.status(200).json(applications);
});

router.get("/myApplications", isAuthenticated, async (_req, res) => {
    
    const userID: string = (_req as any).user.userID;
    const applications: IDegreeCourseApplicationWithCourse[] = await getMyApplications(userID);
    return res.status(200).json(applications);   
});



router.post("/", isAuthenticated, async(_req, res) => {
    try {
        const userID: string = (_req as any).user.userID;
        const isAdmin: boolean = (_req as any).user.isAdministrator;
        const application: IDegreeCourseApplication | undefined = await createDegreeCourseApplication(_req.body, userID, isAdmin);
        if (application) {
            return res.status(201).json(application);
        }   else {
                return res.status(409).json(application);
            } 
    }   catch (error: any) {
                if(error.message === "non-admin can not create applications for someone else") {
                    return res.status(403).json(error.message);
                }

                if(error.message === "can not apply twice to same course during same semester") {
                    return res.status(409).json(error.message);
                }

                if(error.message === "targetPeriodShortName must be WiSe or SoSe") {
                    return res.status(400).json(error.message);
                }

                if(error.message === "targetPeriodYear must not be empty") {
                    return res.status(400).json(error.message);
                }
                return res.status(404).json({Error: "degree course with given id does not exist" + error.message});
            }
});


router.put("/:id", isAuthenticated, async(_req, res) => {
    try {
        const currentUser = (_req as any).user;
        const courseApplication: IDegreeCourseApplication | null = await updateDegreeCourseApplication(_req.params.id, _req.body, currentUser);
        return res.status(200).json({courseApplication});

    }   catch (error: any) {
            if(error.message === "degreecourse application not found") {
                return res.status(404).json(error.message);
            }

            if(error.message === "must not update IDs") {
                return res.status(400).json(error.message);
            }

            if(error.message === "can not edit other users' applications without admin rights") {
                return res.status(403).json(error.message);
            }

            if(error.message === "targetPeriodYear must not be empty") {
                return res.status(400).json(error.message);
            }

            if(error.message === "targetPeriodShortName must be WiSe or SoSe") {
                return res.status(400).json(error.message);
            }

            return res.status(400).json({Error: error.message})
        }
});


router.delete("/:id", isAuthenticated, async(_req, res) => {
    try{
        const currentUserAdminStatus: boolean = (_req as any).user.isAdministrator; ///
        const currentUserID: string = (_req as any).user.userID;
        await deleteApplication(_req.params.id, currentUserAdminStatus, currentUserID);
        return res.status(204).json("deleted");
    } catch (error: any) {
        if (error.message === "can not delete others' applications as non-admin") {
            return res.status(403).json(error.message);
        }
        return res.status(404).json(error.message);
    }

});

export default router;