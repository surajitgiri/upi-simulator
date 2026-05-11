import { createClient } from "redis";

const client = createClient({url: process.env.REDIS_URL})

client.on("error" , (err) => console.error("Redis error:",err));
client.on("connect" , () => console.log("Redis connected"));
client.on("ready" , () => console.log("Redis ready"));

await client.connect();

export default client;