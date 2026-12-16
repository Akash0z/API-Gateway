class Node {
  constructor(){
    this.children = new Map();
    this.exact = null;
    this.wild = null;
  }
}

const split = (p) => p.split("/").filter(Boolean);

class Trie {
  constructor() {this.root = new Node();}

  insert(path, value){
    const isWild = path.endsWith("/*");
    const segs = split(isWild ? path.slice(0, -2) : path);
    let n = this.root;
    for(const s of segs){
      if(!n.children.has(s)){
        n.children.set(s, new Node());
      } 
      n = n.children.get(s);
    }
    if(isWild){
      n.wild = value;
    }
    else{
      n.exact = value;
    }
  }

  match(url){
    const segs = split(url.split("?")[0]);
    let n = this.root;
    let best = n.wild; //deepest wildcard so far / best match so far
    for(const s of segs){
      n = n.children.get(s);
      if(!n){
        return best; //used the wildcard
      }
      if(n.wild){
        best = n.wild;
      }
    }
    return n.exact || best; //exact found so it is returned
  }
}

module.exports = {Trie};