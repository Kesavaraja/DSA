// Reference implementations for the Tries chapter.

export class TrieNode {
  children = new Map<string, TrieNode>();
  isEnd = false;
}

export class Trie {
  root = new TrieNode();

  insert(word: string): void {
    let cur = this.root;
    for (const c of word) {
      if (!cur.children.has(c)) cur.children.set(c, new TrieNode());
      cur = cur.children.get(c) as TrieNode;
    }
    cur.isEnd = true;
  }

  search(word: string): boolean {
    const node = this.walk(word);
    return !!node && node.isEnd;
  }

  startsWith(prefix: string): boolean {
    return this.walk(prefix) !== null;
  }

  wordsWithPrefix(prefix: string): string[] {
    const start = this.walk(prefix);
    if (!start) return [];
    const out: string[] = [];
    const dfs = (node: TrieNode, path: string): void => {
      if (node.isEnd) out.push(path);
      for (const [c, child] of node.children) dfs(child, path + c);
    };
    dfs(start, prefix);
    return out;
  }

  private walk(s: string): TrieNode | null {
    let cur = this.root;
    for (const c of s) {
      const next = cur.children.get(c);
      if (!next) return null;
      cur = next;
    }
    return cur;
  }
}

export class WordDictionary {
  private root = new TrieNode();

  addWord(w: string): void {
    let cur = this.root;
    for (const c of w) {
      if (!cur.children.has(c)) cur.children.set(c, new TrieNode());
      cur = cur.children.get(c) as TrieNode;
    }
    cur.isEnd = true;
  }

  search(w: string): boolean {
    const dfs = (node: TrieNode, i: number): boolean => {
      if (i === w.length) return node.isEnd;
      const c = w[i];
      if (c === ".") {
        for (const child of node.children.values()) {
          if (dfs(child, i + 1)) return true;
        }
        return false;
      }
      const next = node.children.get(c);
      return next ? dfs(next, i + 1) : false;
    };
    return dfs(this.root, 0);
  }
}
