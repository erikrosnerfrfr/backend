import express from "express";
import fs from "fs";
import path from "path";
import { connectMongo } from "./database/mongoose";

import user from "./users/publicUsers.route";
import authUser from "./users/users.route";
import authenticate from "./authenticate/authenticate.route";
import { createDefaultAdmin } from "./authenticate/authenticate.service";
import degreeCourse from "./degreeCourses/degreeCourses.route";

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

async function main(): Promise <void> {
    const app = express();
    const cfg: AppConfig = loadConfig();

    app.use(cors({
        origin: 'http://localhost:3000', // Dein Frontend
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Authorization', 'Content-Type'],
        credentials: true
    }));


    app.use(express.json());
    app.use('/api/publicUsers', user);
    app.use('/api/users', authUser);
    app.use('/api/authenticate', authenticate);
    app.use('/api/degreeCourses', degreeCourse);


    const mongoUrl: string = cfg.database?.mongoUri;

    console.log("mongoURL: " + mongoUrl);
    await connectMongo(mongoUrl);

    await createDefaultAdmin();

    app.listen(cfg.server.port, () => {
        console.log("Server started on port", cfg.server.port);
        console.log("yippii");
    });
}

main().catch(err => {
    console.error("Failed to start server:", err);
    process.exit(1);
});