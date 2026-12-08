import { DegreeCourse, DegreeCourseDocument } from './degreeCourses.model';
import {IDegreeCourse } from './degreeCourses.model'

export async function createDegreeCourse(degreeCourseData : IDegreeCourse): Promise <IDegreeCourse | undefined> {
    console.log(degreeCourseData);
try {

        const duplicateName: DegreeCourseDocument | null = await DegreeCourse.findOne(
            {name: degreeCourseData.name, universityName: degreeCourseData.universityName}
        );
        

        if (!duplicateName) {
            const course: DegreeCourseDocument = await DegreeCourse.create(degreeCourseData);

            await course.save();
            console.log("course created" + course);
            return course;
        }
        
        else if (duplicateName){
            throw new Error ("Course with same name and universityName exists");
            
        }
    } 
    catch (error: unknown) {
        console.error("Error while trying to create Course: " + error);
        throw error;
    }
}


export async function getAllDegreeCourses() : Promise <IDegreeCourse[]>{
    try {
        const courses: DegreeCourseDocument[] = await DegreeCourse.find({});

        if(courses.length === 0) {
            console.log("No Courses");
            return [];
        }

        console.log("all degreeCourses returned")
        return courses;

    } catch (error: unknown) {
        console.error("Error: Failed fetching all degreeCourses: " + error);
        throw error;
    }
}


export async function getDegreeCourseById(id: string) : Promise <IDegreeCourse | null>{
        
  try {
    const course: DegreeCourseDocument | null = await DegreeCourse.findById({_id: id});
    console.log('DegreeCourse: ', course);
    return course;

    }   catch (err: unknown) {
            console.log("degreeCourse not found");
            console.error('Error:', err);
            throw err;
        }
};


export async function updateDegreeCourse(id: String, body: IDegreeCourse) : Promise <IDegreeCourse | null>{

    try {
        const degreeCourse: DegreeCourseDocument | null = await DegreeCourse.findById(id);
        if (degreeCourse) {
            Object.assign(degreeCourse, body)
            await degreeCourse.save();
        };
        
        console.log('degreeCourse edited:', degreeCourse);

        return degreeCourse;

        }   catch (err: unknown) {
                console.error('Error:', err);
                console.log("update didn't work");
                throw err;
            }
};


export async function deleteDegreeCourse(id: string): Promise <void>{
    try {
        const courseExists: IDegreeCourse | null = await getDegreeCourseById(id);
        if (courseExists == null) {
            throw new Error("course does not exist");
        }
        await DegreeCourse.findByIdAndDelete(id);
        console.log("deleted");
    }
    
    catch (err: unknown) {
        throw err;
    }
};