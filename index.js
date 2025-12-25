const fs = require("fs");
const zlib = require("zlib");

////Part1...
const readableStream = fs.createReadStream("./big.txt");
readableStream.on("data", (chunk) => {
  console.log(chunk.toString());
});
readableStream.on("end", () => {
  console.log("Finished reading file");
});

const writableStream = fs.createWriteStream("./dest.txt");
readableStream.pipe(writableStream);
writableStream.on("finish", () => {
  console.log("File copied using streams");
});

const gzipStream = zlib.createGzip();
readableStream.pipe(gzipStream).pipe(writableStream);
writableStream.on("finish", () => {
  console.log("File compressed successfully");
});

////Part2...

const http = require('http');

const users = [
  { id: 1, name: 'fatma', age: '12', email: 'fatma@example.com' },
  { id: 2, name: 'fafatma', age: '12', email: 'fafatma2@example.com' }
];

const server = http.createServer((req, res) => {
  const { url, method } = req;

  // GET all users
  if (url == '/user' && method == "GET") {
    res.write(JSON.stringify(users));
    res.end();
  }
    // GET user by ID
  else if (url.startsWith('/user/') && method === 'GET') {
    const id = parseInt(url.split('/')[2]);
    const user = users.find(u => u.id === id);
    if (!user) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ message: "User not found." }));
      return;
    }
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(user));
  }

  // POST new user
  else if (url == "/home" && method == "POST") {
    let body = '';
    req.on('data', chunk => { body += chunk.toString(); });
    req.on('end', () => {
      const newUser = JSON.parse(body);
      if (users.find(u => u.email === newUser.email)) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: "Email already exists." }));
        return;
      }
      users.push(newUser);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ message: "User added successfully." }));
    });
  }

  // PATCH update user
  else if (url.startsWith('/user/') && method === 'PATCH') {
    const id = parseInt(url.split('/')[2]);
    let body = '';
    req.on('data', chunk => { body += chunk.toString(); });
    req.on('end', () => {
      const updates = JSON.parse(body);
      const user = users.find(u => u.id === id);
      if (!user) {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: "User not found." }));
        return;
      }
      if (updates.name) user.name = updates.name;
      if (updates.age) user.age = updates.age;
      if (updates.email) user.email = updates.email;
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ message: "User updated successfully." }));
    });
  }

  // DELETE user
  else if (url.startsWith('/user/') && method === 'DELETE') {
    const id = parseInt(url.split('/')[2]);
    const index = users.findIndex(u => u.id === id);
    if (index === -1) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ message: "User not found." }));
      return;
    }
    users.splice(index, 1); 
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ message: "User deleted successfully." }));
  }

  else {
    res.writeHead(404);
    res.end();
  }
});

server.listen(3000, () => {
  console.log('server opened', 3000);
});
