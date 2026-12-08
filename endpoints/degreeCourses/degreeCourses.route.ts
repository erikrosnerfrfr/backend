import { Router } from "express";
import { createDegreeCourse, deleteDegreeCourse, getAllDegreeCourses, getDegreeCourseById, updateDegreeCourse } from "./degreeCourses.service";
import {isAuthenticated, isAdmin} from "../middleware/middleware";
import { DegreeCourse, IDegreeCourse, DegreeCourseDocument } from "./degreeCourses.model";
import { getAllDegreeCourseApplications } from "../degreeCourseApplication/degreeCourseApplication.service";
import { IDegreeCourseApplication } from "../degreeCourseApplication/degreeCourseApplication.model";

const router: Router = Router();

router.get("/", async (_req, res) => {

    const universityShortName = _req.query;
    console.log(universityShortName);

    if (universityShortName) {
        const courses: DegreeCourseDocument[] = await DegreeCourse.find(universityShortName);
        return res.status(200).json(courses);
    }
    const courses: IDegreeCourse[] = await getAllDegreeCourses();
    return res.status(200).json(courses);
    });


router.post("/", isAuthenticated, isAdmin, async(_req, res) => {
    try {
        const newCourse: IDegreeCourse| undefined = await createDegreeCourse(_req.body);
        if (newCourse) {
            return res.status(201).json(newCourse);
        }   else {
                return res.status(409).json(newCourse);
            } 
    }   catch (error: any) {
                return res.status(400).json({Error: error.message})
            }
});



router.get("/:id", async (_req, res) => {
    const course: IDegreeCourse | null = await getDegreeCourseById(_req.params.id);
    if (course) {
        return res.status(200).json(course);
    } else {
        return res.status(404).json(course);
    }
});





router.put("/:id", isAuthenticated, isAdmin, async(_req, res) => {

    try {

    const courseExists: IDegreeCourse | null = await getDegreeCourseById(_req.params.id);
    
    if (courseExists) {
        
        const course: IDegreeCourse | null = await updateDegreeCourse(_req.params.id, _req.body);
        console.log("update success");
        return res.status(200).json(course);
        
    } else {
        console.log("degreeCourse not found");
        return res.status(404).json({ok: false});}

    } catch (error: any){
        return res.status(409).json({Error: error.message})
    }

});





router.delete("/:id", isAuthenticated, isAdmin, async(_req, res) => {
    try {
        await deleteDegreeCourse(_req.params.id);
        return res.status(204).json({ok: true});
    }
    catch (error: any) {
        return res.status(404).json(error.message);
    }
});


router.get("/:id/degreeCourseApplications", isAuthenticated, isAdmin, async(_req, res) => {
    const degreeCourseID : any = {degreeCourseID: _req.params.id}; 
    const apps: IDegreeCourseApplication[] = await getAllDegreeCourseApplications(degreeCourseID);
    return res.status(200).json(apps);

})
export default router;