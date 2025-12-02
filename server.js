 const http = require('http');
 const app = require('./app');
 const server = http.createServer(app);
 const mongoose = require('mongoose');
 mongoose.set('strictQuery',false);

 const database_url=process.env.database_url;



 //connect  to mongoDb database
mongoose.connect(database_url)
.then(()=>{
console.log("Database connected successfully")
})
.catch((err)=>{
    console.log(err.message)

});

 const port = process.env.port || 3030;
 server.listen(port,function(error){
 	if(error){
 		console.log(error)
 	}else{
 		console.log("The Server is Running at port" +port)
 	}
 })