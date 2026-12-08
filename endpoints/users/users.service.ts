import { IUserDocument, User, UserDocument } from './users.model';
import {IUser } from './users.model'

export async function createUser(userData: IUser): Promise <UserDocument|undefined> {
    
    try {

        if (!userData.userID) {
            throw new Error ("no userID");
        }

        if (!userData.password) {
            throw new Error ("no password");
        }

        if (userData.password == "") {
            throw new Error ("empty password");
        }
        const duplicateUser: UserDocument | null = await User.findOne({userID: userData.userID});

        if (!duplicateUser) {
            const user: UserDocument = await User.create(userData);

            await user.save();
            console.log("user created" + user);
            return user;
        }
        
        else if (duplicateUser){
            console.log("creation failed, userID already exists");
        }
    } 
    catch (error: unknown) {
        console.error("Error while trying to create User: " + error);
        throw error;
    }

    
}

export async function getAllusers(): Promise <UserDocument[]> {
    try {
        const users: UserDocument[] = await User.find({});

        if(users.length === 0) {
            console.log("No Users");
            return [];
        }

        console.log("all users returned")
        return users;

    } catch (error: unknown) {
        console.error("Error: Failed fetching all Users: " + error);
        throw error;
    }
}

export async function getUserById(userID: String): Promise <UserDocument|null> {
        
  try {
    
    const user: UserDocument | null = await User.findOne({userID});
    console.log('User:', user);
    return user;

    }   catch (err: unknown) {
            console.log("user not found");
            console.error('Error:', err);
            throw err;
        }
};
    
export async function updateUser(userID: String, body: IUser, currentUser: any): Promise <UserDocument|null> {

    try {

        if (body.userID != null) {
            throw new Error("Must not update userID");
        }

        if (body.isAdministrator != null && !currentUser.isAdministrator) {
            throw new Error("Can not update isAdministrator as non-admin");
        }

        if (currentUser.userID != userID && !currentUser.isAdministrator) {
            throw new Error ("can not edit other users as non-admin");
        }

        if (body.password == "") {
            throw new Error ("password must not be empty");
        }

        const user: UserDocument | null = await User.findOne({userID});
        if (user && body.userID == null){
            Object.assign(user, body)
            await user.save();
        };
        
        console.log('User edited:', user);

        return user;

        }   catch (err: any) {
                console.log(err.message);
                console.log("update didn't work");
                throw err;
            }
};

export async function deleteUser(userID: String): Promise <void>{
    try {
        const userExists: UserDocument | null = await getUserById(userID);
        if(!userExists) {
            throw new Error ("user does not exist");
        }
        await User.deleteOne({userID});
        console.log("deleted: " + userID);
    }
    catch (err: unknown) {
        throw err;
    }
};