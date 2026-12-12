//basic proxy

require("dotenv").config();
const http = require("http");

const {request} = require("undici"); //engine powering the fetch api

const ROUTE = {
  prefix: "/api/orders",
  upstream: "http://localhost:4002",
};

const server = http.createServer(async (req, res) => {
  if(!req.url.startsWith(ROUTE.prefix)){
    //set headers before sending the request body
    res.writeHead(404, {"content-type": "application/json"});
    //send data
    return res.end(JSON.stringify({error: "No route"}));
  }

  //url slicing
  const path = req.url.slice(ROUTE.prefix.length) || "/";
  //express does this automatically and we can access it directly using req.url

  const upstream = await request(ROUTE.upstream + path, {method: req.method} /*ensures that the request is sent in the same http request*/);
  //request sent to the backend service
  const body = await upstream.body.text();

  res.writeHead(upstream.statusCode, {"content-type": "application/json"});
  res.end(body);

});


server.listen(process.env.PORT, () => {
  console.log(`Gateway on :${process.env.PORT}`);
});

