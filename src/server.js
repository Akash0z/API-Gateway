//the main point where all plugins, the ctx, the proxy are combined

require("dotenv").config();
const http = require("http");
const {compose} = require("./core/pipeline"); //the sequential plugins executor
const {createCtx} = require("./core/ctx"); //the ctx object
const {proxy} = require("./core/proxy"); //the proxy which streams and receives to/from the backend service

//a single backend route..for more backend services add more routes
const ROUTE = {
  name: "orders-api",
  prefix: "/api/orders",
  stripPrefix: "/api/orders",
  upstream: "http://localhost:4002",
  plugins: [], //add plugins later
};

const run = compose(ROUTE.plugins);
//the plugins are applied

const UPSTREAM_ERRORS = ["ECONNREFUSED", "ECONNRESET", "ENOTFOUND", "EPIPE"];
const TIMEOUT_ERRORS = ["UND_ERR_HEADERS_TIMEOUT", "UND_ERR_BODY_TIMEOUT", "UND_ERR_CONNECT_TIMEOUT",
];

//central error handler
function handleError(ctx, err){
  ctx.error = err.code || err.message;
  if(ctx.res.headersSent) return ctx.res.destroy(); //too late for an error
  if(TIMEOUT_ERRORS.includes(err.code)){
    return ctx.respond(504, {error: "Upstream timeout"});
  }
  if(UPSTREAM_ERRORS.includes(err.code) || String(err.code).startsWith("UND_ERR")){
    return ctx.respond(502, {error: "Bad gateway"});
  }
  console.log(err);
  ctx.respond(500, {error: "Internal gateway error"});
};

const server = http.createServer(async (req, res) => {
  const path = req.url.split("?")[0];
  // /api/orders/42?x=1 -> [api/orders/42, x=1] -> api/orders/42

  if(path !== ROUTE.prefix && !path.startsWith(ROUTE.prefix + "/")){
    res.writeHead(404, {"content-type": "application/json"});
    return res.end(JSON.stringify({error: "No route"}));
  }

  const ctx = createCtx(req, res, ROUTE);
  //creates the context object
  res.setHeader("x-request-id", ctx.requestId);

  //logging one line per request when the response finishes
  
  res.on("close" /*response finishes and connection closes*/, () => {
    console.log(
      `${req.method} ${req.url} -> ${res.statusCode} ` +
      `${Date.now() - ctx.startTime}ms id=${ctx.requestId}`
    );
  });
  

  try{
    await run(ctx, proxy); //proxy acts as the finalHandler function
  } catch(err){
    handleError(ctx, err);
  }
});


server.listen(process.env.PORT, () => {
  console.log(`Gateway on :${process.env.PORT}`);
});

