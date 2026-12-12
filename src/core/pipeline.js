//the list of plugins are turned into one function which runs them in order

function compose(plugins){ //array of plugin objects
  return async function run(ctx, finalHandler){
    let last = -1;

    async function dispatch(i){
      if(i <= last) throw new Error("next() called twice");
      last = i;
      //above lines check whether a plugin doesn't get repeated

      const plugin = plugins[i];
      if(!plugin) return finalHandler(ctx); //the plugins complete and returned to proxy

      return plugin.handle(ctx, () => dispatch(i+1));
    }

    return dispatch(0);
  };
}

module.exports = {compose};