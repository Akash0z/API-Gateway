//creates the ctx object which is shared by the plugins
const crypto = require("crypto");

function createCtx(req, res, route) {
  return{
    req,
    res,
    route,
    requestId: req.headers["x-request-id"] || crypto.randomUUID(),
    startTime: Date.now(),
    state: {}, //plugins share data here
    capture: false, //for cache plugin
    error: null,
    respond(status /*this is the status code*/, body, headers = {}){
      if(res,headersSent) return;
      res.writeHead(status, {"content-type": "application/json", ...headers});
      res.end(JSON.stringify(body));
    },
  };
}

module.exports = {createCtx};