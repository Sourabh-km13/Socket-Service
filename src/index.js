import express from "express"
import Redis from "ioredis";
import {createServer} from "node:http"
import { Server } from "socket.io"

const app = express();
const httpServer = createServer(app);

const redisCache = new Redis()

const io = new Server(httpServer,{
    cors:{
        origin:"http://localhost:5500",
        methods:["GET","POST"]
    }
    
})
io.on("connection",(socket)=>{
    console.log("connected to user ", socket.id)
    socket.on("setUserId",(data)=>{
        console.log("userid;",data)
        redisCache.set(data , socket.id)
    })
    socket.on("getConnectionId",async(data)=>{
        const connId = await redisCache.get(data);
        socket.emit('connectionId',connId)
    })
})

app.post("/sendPayload",async(req,res)=>{
    const {userId, payload} = req.body;
    if(!userId || !payload){
        res.status(400).send({
            "message":"invalid request"
        })
    }
    const socketId = await redisCache.get(userId)
    if(socketId){
        io.to(socketId).emit("submissionPayloadResponse",payload)
        res.send('payload sent successfully')
    }
    else{
        res.send("user does not exist")
    }
})

httpServer.listen(3000,()=>{
    console.log('server running on port 3000');
    
     
})