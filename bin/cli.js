#!/usr/bin/env node

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const template = path.join(path.dirname(fileURLToPath(import.meta.url)), "../todomvc");
const destination = process.argv[2];

if (!destination) {
    console.log("Err: No project name specified");
    process.exit(1);
}

fs.cpSync(template, destination, {
    recursive: true
});

console.log("Next Steps...");
console.log(" 1. git init");
console.log(" 2. npm i");