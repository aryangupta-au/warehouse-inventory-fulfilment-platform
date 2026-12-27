const {createApp}=require("./app");
const config=require("./config");
const {server}=createApp();
server.listen(config.port,()=>console.log(`Warehouse platform listening on http://localhost:${config.port}`));
