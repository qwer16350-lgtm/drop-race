const http=require("http"),fs=require("fs");
http.createServer((req,res)=>{
const route=req.url.split("?")[0].slice(1);
const path=!route||route==="index.html"?"DropRace.html":route;
if(!["DropRace.html","DropRace-Hive.mp4"].includes(path)){res.writeHead(404).end();return}
if(!/^[\w.-]+$/.test(path)||!fs.existsSync(__dirname+"/"+path)||!fs.statSync(__dirname+"/"+path).isFile()){res.writeHead(404).end();return}
res.setHeader("Cache-Control","no-store");
res.setHeader("Content-Type",path.endsWith(".mp4")?"video/mp4":"text/html; charset=utf-8");
res.setHeader("Content-Length",fs.statSync(__dirname+"/"+path).size);
fs.createReadStream(__dirname+"/"+path).pipe(res)
}).listen(5187,"::1");
