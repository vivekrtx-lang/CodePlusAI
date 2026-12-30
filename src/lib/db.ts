import mongoose from "mongoose";


type connectionObject={
    isConnected?:number // ,means object me ye field ho bhi skta h ya nhi bhi....
}
const connection:connectionObject={} //initiall isko empty object ki tarh initialize kro
const dbConnect=async function(): Promise<void>{
    if(connection.isConnected){
        console.log("database is already connected!");
        return;
    }
    try{
        const db = await mongoose.connect(process.env.MONGODB_URI||" ",{});
        console.log("Databse connected successfully");
        connection.isConnected=db.connections[0].readyState;

    }
    catch(err){
        console.log("Database connection error",err);
        process.exit(1);
    }
}
export default dbConnect;
