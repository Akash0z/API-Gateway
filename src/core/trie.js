class Node {
  constructor(){
    this.children = new Map();
    this.exact = null; //stores .../users
    this.wild = null; //stores  .../users/*
  }
}

const split = (p) => p.split("/").filter(Boolean);
// /api/v1/ becomes ["api", "v1"]

class Trie {
  constructor() {this.root = new Node();}

  insert(path, value){
    const isWild = path.endsWith("/*"); //checks for wild cards
    const segs = split(isWild ? path.slice(0, -2) : path);
    // if the route is a wildcard then removes the "/*" part

    let n = this.root;
    for(const s of segs){
      if(!n.children.has(s) /*checks if the current node already has a child*/){
        n.children.set(s, new Node()); //no child then create one
      } 
      n = n.children.get(s);
    }

    if(isWild){
      n.wild = value; //saves value in wild of final node if it is a wild card
    }
    else{
      n.exact = value; //saves value in exact of final node if it is an exact match
    }
  }

  //method for finding the best route
  match(url){
    const segs = split(url.split("?")[0] /*this split removes the query parameters*/); //this outer split is the helper function which returns an array of segments of the url
    let n = this.root;
    let best = n.wild; //deepest wildcard so far / best match so far
    for(const s of segs){
      n = n.children.get(s);
      if(!n /*no further matches*/){
        return best; //used the wildcard
      }
      if(n.wild /*further wild match present*/){
        best = n.wild; //better outcome so set it as best
      }
    }
    return n.exact || best; //if exact present then return it or return the best matched result
  }
}

module.exports = {Trie};