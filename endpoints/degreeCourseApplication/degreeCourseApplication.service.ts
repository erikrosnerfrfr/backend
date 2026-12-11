import { ParsedQs } from 'qs';
import { DegreeCourseApplication } from './degreeCourseApplication.model';
import {IDegreeCourseApplication, DegreeCourseApplicationDocument } from './degreeCourseApplication.model';
import { DegreeCourse, IDegreeCourse } from '../degreeCourses/degreeCourses.model';

export interface IDegreeCourseApplicationWithCourse extends IDegreeCourseApplication {
    id: string;
    degreeCourseName: string | null;
    universityShortName: string | null;
    departmentShortName: string | null;
}

async function addCourseDetails(applications: DegreeCourseApplicationDocument[]): Promise<IDegreeCourseApplicationWithCourse[]> {
    const courseIDs = [...new Set(applications.map(application => application.degreeCourseID))];
    const courses = await DegreeCourse.find({_id: {$in: courseIDs}})
        .select('name universityShortName departmentShortName')
        .lean();
    const coursesByID = new Map(courses.map(course => [String(course._id), course]));

    return applications.map(application => {
        const course = coursesByID.get(application.degreeCourseID);
        return {
            id: application.id,
            applicantUserID: application.applicantUserID,
            degreeCourseID: application.degreeCourseID,
            targetPeriodYear: application.targetPeriodYear,
            targetPeriodShortName: application.targetPeriodShortName,
            degreeCourseName: course?.name ?? null,
            universityShortName: course?.universityShortName ?? null,
            departmentShortName: course?.departmentShortName ?? null
        };
    });
}

export async function getAllDegreeCourseApplications(targetID: ParsedQs): Promise<IDegreeCourseApplicationWithCourse[]> {
    try {

        if (targetID) {
            const applications: DegreeCourseApplicationDocument[] = await DegreeCourseApplication.find(targetID);

            if(applications.length === 0) {
                console.log("No applications");
                return [];
            }

            return await addCourseDetails(applications);
        }
            const applications: DegreeCourseApplicationDocument[] = await DegreeCourseApplication.find({});
    
            if(applications.length === 0) {
                console.log("No applications");
                return [];
            }
    
            console.log("all applications returned")
            return await addCourseDetails(applications);
    
        } catch (error: unknown) {
            console.error("Error: Failed fetching all applications: " + error);
            throw error;
        }
}

export async function getMyApplications(userID: string): Promise<IDegreeCourseApplicationWithCourse[]> {
    try {
            const myApplications: DegreeCourseApplicationDocument[] = await DegreeCourseApplication.find({applicantUserID: userID});
    
            if(myApplications.length === 0) {
                console.log("No applications");
                return [];
            }
    
            console.log("all applications returned")
            return await addCourseDetails(myApplications);
    
        } catch (error: unknown) {
            console.error("Error: Failed fetching all of user: "+ userID +" applications: " + error);
            throw error;
        }
}

export async function createDegreeCourseApplication(degreeCourseApplicationData : IDegreeCourseApplication, userID: string, isAdmin: boolean): Promise<IDegreeCourseApplication|undefined> {
    console.log(degreeCourseApplicationData);
    try {

        if(!degreeCourseApplicationData.applicantUserID) {
            degreeCourseApplicationData.applicantUserID = userID;
        }

        if(degreeCourseApplicationData.applicantUserID != userID && !isAdmin) {
            throw new Error("non-admin can not create applications for someone else");
        }

        const duplicate = await DegreeCourseApplication.findOne(
            {applicantUserID: degreeCourseApplicationData.applicantUserID,
            degreeCourseID: degreeCourseApplicationData.degreeCourseID,
            targetPeriodYear: degreeCourseApplicationData.targetPeriodYear,
            targetPeriodShortName: degreeCourseApplicationData.targetPeriodShortName}
        );

        console.log("duplicate: " + duplicate);

        if (duplicate) {
            throw new Error ("can not apply twice to same course during same semester");
        }
        

        if (!duplicate) {
            console.log(degreeCourseApplicationData.degreeCourseID);
            const validCourse: IDegreeCourse | null = await DegreeCourse.findOne({_id: degreeCourseApplicationData.degreeCourseID});
            if(!validCourse) {
                throw new Error ("DegreeCourse with id: "+ validCourse +" does not exist");
            }

            if(degreeCourseApplicationData.targetPeriodShortName != "WiSe" &&
                degreeCourseApplicationData.targetPeriodShortName != "SoSe") {
                throw new Error ("targetPeriodShortName must be WiSe or SoSe");
            }

            if(degreeCourseApplicationData.targetPeriodYear == "" || 
                degreeCourseApplicationData.targetPeriodYear ==null) {
                throw new Error("targetPeriodYear must not be empty");
            }
            
            const course: DegreeCourseApplicationDocument = await DegreeCourseApplication.create(degreeCourseApplicationData);


            await course.save();
            console.log("course created" + course);
            return course;
        }
        
        
    } 
    catch (error: unknown) {
        console.error("Error while trying to create Course");
        throw error;
    }
}



export async function updateDegreeCourseApplication(id: string, body: IDegreeCourseApplication, currentUser: any): Promise <IDegreeCourseApplication|null> {
    try {
        console.log("aufruf von updateDegreeCourseApplication");
        const exists: DegreeCourseApplicationDocument | null = await DegreeCourseApplication.findById(id);
        if (!exists){
            throw new Error("degreecourse application not found");
        }

        console.log(body);
        console.log(currentUser.userID);

        const authorized: DegreeCourseApplicationDocument[] = await DegreeCourseApplication.find({degreeCourseID: id, applicantUserID: currentUser.userID});
        console.log("authorized: " + authorized);
        if(authorized != null && !currentUser.isAdministrator) {
            throw new Error("can not edit other users' applications without admin rights");
        }

        if (body.targetPeriodYear && body.targetPeriodYear == "") {
            throw new Error ("targetPeriodYear must not be empty");
        }

        if(body.applicantUserID != null || body.degreeCourseID != null) {
            console.log(body.applicantUserID + body.degreeCourseID);
            throw new Error("must not update IDs");
        }

        if(body.targetPeriodShortName && body.targetPeriodShortName != "WiSe" &&
                body.targetPeriodShortName != "SoSe"
            ) {
                throw new Error ("targetPeriodShortName must be WiSe or SoSe");
            }

        Object.assign(exists, body)
        await exists.save();
        return exists;

    } catch(err: unknown) {
        throw err;
    }

}

export async function deleteApplication(applicationID: string, currentUserAdminStatus: boolean, currentUserID: string): Promise <void> {
    try {
        const exists: DegreeCourseApplicationDocument | null = await DegreeCourseApplication.findOne({_id: applicationID});
        console.log(exists);
        if(!exists) {
            throw new Error("application does not exist");
        }

        if(currentUserAdminStatus == true) {
            await DegreeCourseApplication.findByIdAndDelete(applicationID);
            console.log("deleted");
        }

        else {
            if (exists.applicantUserID != currentUserID) {
                throw new Error ("can not delete others' applications as non-admin");
            }

            else {
                await DegreeCourseApplication.findByIdAndDelete(applicationID);
                console.log("deleted");
            }
        }
    } catch (err: unknown) {
        throw err;
    }
}