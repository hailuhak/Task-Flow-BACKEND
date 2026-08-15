import prisma from "./lib/prisma.js";

const tasks = await prisma.task.findMany();

console.log(tasks);

await prisma.$disconnect();