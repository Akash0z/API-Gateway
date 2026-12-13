const {request} = require("undici");
const {pipeline} = require("stream/promises");

//headers which should not be forwarded between hops
const HOP = new Set([
  "connection", "keep-alive", "transfer-encoding", "upgrade",
  "proxy-connection", "te", "trailer", "host",
]);

function clean(headers){
  const out = {};
  for(const [k, v] of Object.entries(headers)){
    if(!HOP.has(k)){
      out[k] = v;
    }
  }
  return out;
}

//strip url -> /api/orders/42?x=1  ->  http://localhost:4002/42?x=1
function buildTarget(route, url){
  let path = url;
  if(route.stripPrefix && path.startsWith(route.stripPrefix)){
    path = path.slice(route.stripPrefix.length);
  }
  if(!path.startsWith("/")){
    path = "/" + path;
  }

  return route.upstream + path;
}

async function proxy(ctx){
  const {req, res, route} = ctx;
  const hasBody = !["GET", "HEAD"].includes(req.method); //checks whether the request is allowed to contain a body

  const headers = clean(req.headers);

  headers["x-request-id"] = ctx.requestId;
  //headers["x-forwarded-for"] = ctx.socket.remoteAddress;

  const up = await request(buildTarget(route, req.url), {
    method: req.method, //send to the backend service with the same method
    headers, //same headers
    body: hasBody ? req : undefined, //if body present then with same body
    headersTimeout: route.timeouts?.headersMs ?? 5000, //if backend takes more than 5 secs to return response headers then abort the request
    bodyTimeout: route.timeouts?.bodyMs ?? 10000, //if backend takes more than 10 secs dealing with the request then abort the request
  });

  ctx.upstreamStatus = up.statusCode;
  ctx.upstreamHeaders = clean(up.headers);

  //if to be cached
  if(ctx.capture){
    //buffer the full body for it to be cached 
    ctx.upstreamBody = Buffer.from(await up.body.arrayBuffer());
    res.writeHead(up.statusCode, ctx.upstreamHeaders);
    res.end(ctx.upstreamBody);
  } else{
    //stream straight without caching
    res.writeHead(up.statusCode, ctx.upstreamHeaders);
    await pipeline(up.body, res);
  }
}

module.exports = {proxy};

