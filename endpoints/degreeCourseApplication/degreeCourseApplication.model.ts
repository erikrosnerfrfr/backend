import { Schema, model, HydratedDocument } from 'mongoose';

// 1. Create an interface representing a document in MongoDB.
export interface IDegreeCourseApplication {
    applicantUserID: string;
    degreeCourseID: string;
    targetPeriodYear: string;
    targetPeriodShortName: string;
}

const DegreeCourseApplicationSchema: Schema<IDegreeCourseApplication> = new Schema<IDegreeCourseApplication>({
  applicantUserID: {type: String, required: true},
  degreeCourseID: { type: String, required: true},
  targetPeriodYear: { type: String, required: true },
  targetPeriodShortName: { type: String, required: true }
});

//https://stackoverflow.com/questions/7034848/mongodb-output-id-instead-of-id
DegreeCourseApplicationSchema.set('toJSON', {
     transform: function (doc, ret: any, options) {
         ret.id = ret._id;
         delete ret._id;
         delete ret.__v;
     }
});

DegreeCourseApplicationSchema.index({applicantUserID: 1, degreeCourseID: 1, targetPeriodYear: 1, targetPeriodShortName: 1}, {unique: true});
export const DegreeCourseApplication = model<IDegreeCourseApplication>('DegreeCourseApplication', DegreeCourseApplicationSchema);
export type DegreeCourseApplicationDocument = HydratedDocument<IDegreeCourseApplication>;
