class TreeNode {
  val: number;
  left: TreeNode | null;
  right: TreeNode | null;

  constructor(val?: number, left?: TreeNode | null, right?: TreeNode | null) {
    this.val = val === undefined ? 0 : val;
    this.left = left === undefined ? null : left;
    this.right = right === undefined ? null : right;
  }
}

function invertTree(root: TreeNode | null): TreeNode | null {
  if (!root) {
    return null;
  }

  const queue: TreeNode[] = [root];

  while (queue.length > 0) {
    const currentNode = queue.shift()!;

    [currentNode.left, currentNode.right] = [
      currentNode.right,
      currentNode.left,
    ];

    if (currentNode.left) {
      queue.push(currentNode.left);
    }

    if (currentNode.right) {
      queue.push(currentNode.right);
    }
  }
  return root;
}

// Example
const root = new TreeNode(5);
root.left = new TreeNode(3);
root.right = new TreeNode(8);
root.left.left = new TreeNode(1);
root.left.right = new TreeNode(7);
root.right.left = new TreeNode(2);
root.right.right = new TreeNode(6);

console.log(JSON.stringify(invertTree(root), null, 2));
