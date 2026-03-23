// Safe expression evaluator for SRTC bindings
// Parses micro-expressions like "$state.obj_x + 10" without using eval

type EvalContext = {
  $state: Record<string, unknown>;
  $event?: Record<string, unknown>;
};

// Tokenizer
type Token =
  | { type: "number"; value: number }
  | { type: "string"; value: string }
  | { type: "boolean"; value: boolean }
  | { type: "var"; name: string }
  | { type: "op"; op: string }
  | { type: "lparen" }
  | { type: "rparen" };

function tokenize(expr: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < expr.length) {
    if (/\s/.test(expr[i])) { i++; continue; }
    if (expr[i] === '(') { tokens.push({ type: 'lparen' }); i++; continue; }
    if (expr[i] === ')') { tokens.push({ type: 'rparen' }); i++; continue; }

    // Two-char operators
    if (i + 1 < expr.length) {
      const two = expr.slice(i, i + 2);
      if (['<=', '>=', '==', '!=', '&&', '||'].includes(two)) {
        tokens.push({ type: 'op', op: two }); i += 2; continue;
      }
    }
    // Single char operators (- is always an operator here; unary minus handled below)
    if (['+', '*', '/', '%', '<', '>'].includes(expr[i])) {
      tokens.push({ type: 'op', op: expr[i] }); i++; continue;
    }
    // Minus: distinguish operator vs unary negative
    if (expr[i] === '-') {
      const prev = tokens[tokens.length - 1];
      const isUnary = !prev || prev.type === 'op' || prev.type === 'lparen';
      if (isUnary && /\d/.test(expr[i + 1] ?? '')) {
        // Unary negative number
        let j = i + 1;
        while (j < expr.length && /[\d.]/.test(expr[j])) j++;
        tokens.push({ type: 'number', value: parseFloat(expr.slice(i, j)) });
        i = j; continue;
      }
      tokens.push({ type: 'op', op: '-' }); i++; continue;
    }
    // Variable reference: $state.xxx or $event.xxx
    if (expr[i] === '$') {
      let j = i;
      while (j < expr.length && /[\w.$]/.test(expr[j])) j++;
      tokens.push({ type: 'var', name: expr.slice(i, j) });
      i = j; continue;
    }
    // Number
    if (/\d/.test(expr[i])) {
      let j = i;
      while (j < expr.length && /[\d.]/.test(expr[j])) j++;
      tokens.push({ type: 'number', value: parseFloat(expr.slice(i, j)) });
      i = j; continue;
    }
    // Boolean literals
    if (expr.slice(i, i + 4) === 'true') { tokens.push({ type: 'boolean', value: true }); i += 4; continue; }
    if (expr.slice(i, i + 5) === 'false') { tokens.push({ type: 'boolean', value: false }); i += 5; continue; }
    // String literal
    if (expr[i] === '"' || expr[i] === "'") {
      const q = expr[i]; let j = i + 1;
      while (j < expr.length && expr[j] !== q) j++;
      tokens.push({ type: 'string', value: expr.slice(i + 1, j) });
      i = j + 1; continue;
    }
    i++; // skip unknown
  }
  return tokens;
}

function resolveVar(name: string, ctx: EvalContext): unknown {
  const parts = name.split('.');
  const root = parts[0] === '$state' ? ctx.$state : parts[0] === '$event' ? ctx.$event : undefined;
  if (!root) return undefined;
  let current: unknown = root;
  for (let i = 1; i < parts.length; i++) {
    if (current == null || typeof current !== 'object') return undefined;
    current = (current as Record<string, unknown>)[parts[i]];
  }
  return current;
}

function applyOp(op: string, left: unknown, right: unknown): unknown {
  const l = left as number;
  const r = right as number;
  switch (op) {
    case '+': return typeof left === 'string' || typeof right === 'string'
      ? String(left) + String(right)
      : l + r;
    case '-': return l - r;
    case '*': return l * r;
    case '/': return r !== 0 ? l / r : 0;
    case '%': return l % r;
    case '<': return l < r;
    case '>': return l > r;
    case '<=': return l <= r;
    case '>=': return l >= r;
    case '==': return left === right;
    case '!=': return left !== right;
    case '&&': return left && right;
    case '||': return left || right;
    default: return undefined;
  }
}

const OP_PRECEDENCE: Record<string, number> = {
  '||': 1, '&&': 2,
  '==': 3, '!=': 3,
  '<': 4, '>': 4, '<=': 4, '>=': 4,
  '+': 5, '-': 5,
  '*': 6, '/': 6, '%': 6,
};

// Simple Pratt-style parser (iterative with operator stack)
function parseExpr(tokens: Token[], ctx: EvalContext): unknown {
  const values: unknown[] = [];
  const ops: string[] = [];

  function applyTop() {
    const op = ops.pop()!;
    const right = values.pop();
    const left = values.pop();
    values.push(applyOp(op, left, right));
  }

  let i = 0;
  while (i < tokens.length) {
    const tok = tokens[i];
    if (tok.type === 'number') { values.push(tok.value); i++; }
    else if (tok.type === 'boolean') { values.push(tok.value); i++; }
    else if (tok.type === 'string') { values.push(tok.value); i++; }
    else if (tok.type === 'var') { values.push(resolveVar(tok.name, ctx)); i++; }
    else if (tok.type === 'lparen') {
      // find matching rparen
      let depth = 1; let j = i + 1;
      while (j < tokens.length && depth > 0) {
        if (tokens[j].type === 'lparen') depth++;
        if (tokens[j].type === 'rparen') depth--;
        j++;
      }
      const inner = tokens.slice(i + 1, j - 1);
      values.push(parseExpr(inner, ctx));
      i = j;
    }
    else if (tok.type === 'op') {
      const prec = OP_PRECEDENCE[tok.op] ?? 0;
      while (ops.length && (OP_PRECEDENCE[ops[ops.length - 1]] ?? 0) >= prec) {
        applyTop();
      }
      ops.push(tok.op);
      i++;
    }
    else { i++; }
  }
  while (ops.length) applyTop();
  return values[0];
}

/** Evaluate a binding expression safely */
export function evaluate(expr: string, ctx: EvalContext): unknown {
  try {
    const tokens = tokenize(expr.trim());
    if (tokens.length === 0) return undefined;
    return parseExpr(tokens, ctx);
  } catch {
    return undefined;
  }
}

/** Execute a mutation update expression: "$state.key = $expr" */
export function executeMutation(
  updateExpr: string,
  state: Record<string, unknown>,
  eventCtx?: Record<string, unknown>
): Record<string, unknown> {
  const ctx: EvalContext = { $state: state, $event: eventCtx };
  const eqIdx = updateExpr.indexOf('=');
  if (eqIdx === -1) return state;

  const lhs = updateExpr.slice(0, eqIdx).trim();
  const rhs = updateExpr.slice(eqIdx + 1).trim();

  if (!lhs.startsWith('$state.')) return state;
  const path = lhs.slice('$state.'.length);
  const value = evaluate(rhs, ctx);

  // Support nested paths like "player.x"
  const keys = path.split('.');
  if (keys.length === 1) return { ...state, [keys[0]]: value };
  // Deep set
  const result = { ...state };
  let current: Record<string, unknown> = result;
  for (let i = 0; i < keys.length - 1; i++) {
    current[keys[i]] = { ...(current[keys[i]] as Record<string, unknown> ?? {}) };
    current = current[keys[i]] as Record<string, unknown>;
  }
  current[keys[keys.length - 1]] = value;
  return result;
}

/** Evaluate a condition expression, returns boolean */
export function evaluateCondition(
  condition: string,
  state: Record<string, unknown>,
  eventCtx?: Record<string, unknown>
): boolean {
  const ctx: EvalContext = { $state: state, $event: eventCtx };
  return Boolean(evaluate(condition, ctx));
}

/** Evaluate a binding value (for SVG props) */
export function evaluateBinding(
  expr: string,
  state: Record<string, unknown>
): unknown {
  const ctx: EvalContext = { $state: state };
  return evaluate(expr, ctx);
}
