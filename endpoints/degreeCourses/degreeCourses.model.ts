import { Schema, model, HydratedDocument } from 'mongoose';

// 1. Create an interface representing a document in MongoDB.
export interface IDegreeCourse {
    name: string;
    shortName: string;
    universityName: string;
    universityShortName: string;
    departmentName: string;
    departmentShortName: string;
}

const DegreeCourseSchema: Schema<IDegreeCourse> = new Schema<IDegreeCourse>({
  name: {type: String, required: true},
  shortName: {type: String, required: true},
  universityName: { type: String, required: true},
  universityShortName: { type: String, required: true },
  departmentName: { type: String, required: true },
  departmentShortName: { type: String, required: true}
});

//https://stackoverflow.com/questions/7034848/mongodb-output-id-instead-of-id
DegreeCourseSchema.set('toJSON', {
     transform: function (doc, ret: any, options) {
         ret.id = ret._id;
         delete ret._id;
         delete ret.__v;
     }
});

DegreeCourseSchema.index({name: 1, universityName: 1}, {unique: true});
export const DegreeCourse = model<IDegreeCourse>('DegreeCourse', DegreeCourseSchema);
export type DegreeCourseDocument = HydratedDocument<IDegreeCourse>;

