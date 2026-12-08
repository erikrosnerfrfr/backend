import { Schema, model, HydratedDocument } from 'mongoose';
import bcrypt from 'bcryptjs'

// 1. Create an interface representing a document in MongoDB.
export interface IUser {
    userID: string;
    firstName: string;
    lastName: string;
    password: string;
    isAdministrator: boolean;
}

export interface IUserDocument extends IUser, Document {};

// 2. Create a Schema corresponding to the document interface.
const userSchema: Schema<IUserDocument> = new Schema<IUserDocument>({
  userID: { type: String, required: true, unique: true },
  firstName: { type: String, required: false },
  lastName: { type: String, required: false },
  password: { type: String, required: true},
  isAdministrator: {type: Boolean, default: false}

});

//https://stackoverflow.com/questions/7034848/mongodb-output-id-instead-of-id
userSchema.set('toJSON', {
     transform: function (doc, ret: any, options) {
         ret.id = ret._id;
         delete ret._id;
         delete ret.__v;
         delete ret.password;
     }
});


//https://stackoverflow.com/questions/75498691/mongoose-presave-giving-a-error-typescript
userSchema.pre('save', async function(next) {
  try {
    // Check if the password has been modified
    if (!this.isModified('password')) return next();
    
    // Generate a salt and hash the password
    const salt: string = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    
    next();
  } catch (error) {
      next(error as Error); // Pass any errors to the next middleware
    }
});

// 3. Create a Model.
export const User = model<IUserDocument>('User', userSchema);
export type UserDocument = HydratedDocument<IUser>;
