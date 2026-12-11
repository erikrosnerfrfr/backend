import express, {Request, Response} from "express";
import fs from "fs";
import path from "path";
import https from "https";
import { connectMongo } from "./database/mongoose";

import user from "./users/publicUsers.route";
import authUser from "./users/users.route";
import authenticate from "./authenticate/authenticate.route";
import { createDefaultAdmin } from "./authenticate/authenticate.service";
import degreeCourse from "./degreeCourses/degreeCourses.route";
import degreeCourseApplication from "./degreeCourseApplication/degreeCourseApplication.route";
import abnahme from "./abnahme/abnahme.route";

const cors = require ('cors');


console.log("Trying to start server");

type AppConfig = {
    server: { port: number; apiPrefix: string }, database: {mongoUri: string};
}

function loadConfig(): AppConfig {
    const p: string = path.join(__dirname, "..", "config", "default.json");
    const raw: string = fs.readFileSync(p, "utf-8");
    return JSON.parse(raw);
}

async function main() {
    const app = express();

    const options = {
        key: fs.readFileSync(path.join(__dirname, '..','key.pem')),
        cert: fs.readFileSync(path.join(__dirname, '..','cert.pem'))
    };
    const cfg: AppConfig = loadConfig();
    console.log(cfg);

    app.use(cors({
        origin: 'http://localhost:3000', // Dein Frontend
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Authorization', 'Content-Type'],
        exposedHeaders: ['Authorization'],
        credentials: true
    }));



    app.use(express.json());
    app.use('/api/publicUsers', user);
    app.use('/api/users', authUser);
    app.use('/api/authenticate', authenticate);
    app.use('/api/degreeCourses', degreeCourse);
    app.use('/api/degreeCourseApplications', degreeCourseApplication);
    app.use('/api/abnahme', abnahme);

    //app.use('*', cors());

    app.use((req: Request, res: Response) => {
        return res.status(404).json("endpoint does not exist");
    });


    const mongoUrl: string = cfg.database?.mongoUri;

    console.log("mongoURL: " + mongoUrl);
    await connectMongo(mongoUrl);

    await createDefaultAdmin();

    https.createServer(options, app).listen(cfg.server.port, () => {
        console.log("HTTPS Server started on port", cfg.server.port);
        console.log("yippii");
    });
}

main().catch(err => {
    console.error("Failed to start server:", err);
    process.exit(1);
});