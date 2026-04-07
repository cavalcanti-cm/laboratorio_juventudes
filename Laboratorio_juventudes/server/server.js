const http = require("http")
const fs = require("fs")
const path = require("path")

const port = 4000

const server = http.createServer((req, res) => {

let filePath = "." + req.url

// página inicial
if (filePath === "./") {
filePath = "./index.html"
}

// extensão do arquivo
const ext = path.extname(filePath)

// tipos de conteúdo
let type = "text/html"

switch(ext){

case ".css":
type = "text/css"
break

case ".js":
type = "text/javascript"
break

case ".json":
type = "application/json"
break

case ".png":
type = "image/png"
break

case ".jpg":
type = "image/jpg"
break

case ".svg":
type = "image/svg+xml"
break

case ".ico":
type = "image/x-icon"
break

}

// leitura do arquivo
fs.readFile(filePath, (err, content) => {

if(err){

// se não achar a página
if(err.code === "ENOENT"){
fs.readFile("./404.html",(err,content)=>{
res.writeHead(404,{"Content-Type":"text/html"})
res.end(content || "Página não encontrada")
})
}else{

res.writeHead(500)
res.end("Erro no servidor")

}

return
}

res.writeHead(200, {"Content-Type": type})
res.end(content)

})

})

server.listen(port, () => {

console.log("Servidor rodando em:")
console.log("http://localhost:" + port)

})