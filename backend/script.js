import {prisma} from "./src/config/db.js"

async function main(){
    const allUsers = await prisma.user.findMany({
        where:{id:"345646"}
    });
    console.log("All users:" , JSON.stringify(allUsers, null, 2));
    
}

main()
.then(async () => {
    await prisma.$disconnect();
})
.catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
})