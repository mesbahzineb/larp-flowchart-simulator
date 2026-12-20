/* Safe Tokenizer & Recursive-Descent Expression Evaluator for LARP (Arabic & French) */
window.LarpParser = (function () {
  const IDENT_START = /[\p{L}_]/u;
  const IDENT_CHAR = /[\p{L}\p{N}_]/u;

  function msg(key, extra) {
    const base = window.LarpI18n ? window.LarpI18n.t(key) : key;
    return extra !== undefined ? `${base} ${extra}` : base;
  }

  function tokenize(input) {
    const tokens = [];
    let i = 0;
    const len = input.length;

    while (i < len) {
      const ch = input[i];

      if (/\s/.test(ch)) {
        i++;
        continue;
      }

      // String literal ("..." or '...')
      if (ch === '"' || ch === "'") {
        const quote = ch;
        i++;
        let str = "";
        while (i < len && input[i] !== quote) {
          if (input[i] === "\\" && i + 1 < len) {
            i++;
          }
          str += input[i++];
        }
        if (i >= len) {
          throw new Error(msg("errUnclosedStr", `(${quote})`));
        }
        i++;
        tokens.push({ type: "STRING", value: str });
        continue;
      }

      // Number literal
      if (/[0-9]/.test(ch) || (ch === "." && i + 1 < len && /[0-9]/.test(input[i + 1]))) {
        let numStr = "";
        while (i < len && /[0-9.]/.test(input[i])) {
          numStr += input[i++];
        }
        const val = Number(numStr);
        if (Number.isNaN(val)) {
          throw new Error(msg("errInvalidNum", numStr));
        }
        tokens.push({ type: "NUMBER", value: val });
        continue;
      }

      // Multi-char operators: 0 =< a means 0 <= a (a >= 0), 0 => a means 0 >= a (a <= 0)
      const two = input.slice(i, i + 2);
      if (two === "<=" || two === ">=" || two === "=<" || two === "=>" || two === "<>" || two === "!=" || two === "==" || two === "**" || two === "<-") {
        tokens.push({ type: "OP", value: two });
        i += 2;
        continue;
      }

      // Single-char operators & punctuation
      if ("+-*/\\%^&=<>←(),،".includes(ch)) {
        if (ch === "(") tokens.push({ type: "LPAREN", value: ch });
        else if (ch === ")") tokens.push({ type: "RPAREN", value: ch });
        else if (ch === "," || ch === "،") tokens.push({ type: "COMMA", value: "," });
        else tokens.push({ type: "OP", value: ch });
        i++;
        continue;
      }

      // Identifier or keyword (Latin or Arabic)
      if (IDENT_START.test(ch)) {
        let word = "";
        while (i < len && IDENT_CHAR.test(input[i])) {
          word += input[i++];
        }
        const upper = word.toUpperCase();
        if (upper === "MOD" || word === "باقي") {
          tokens.push({ type: "OP", value: "MOD" });
        } else if (upper === "DIV") {
          tokens.push({ type: "OP", value: "DIV" });
        } else if (upper === "ET" || upper === "AND" || word === "و") {
          tokens.push({ type: "OP", value: "AND" });
        } else if (upper === "OU" || upper === "OR" || word === "أو") {
          tokens.push({ type: "OP", value: "OR" });
        } else if (upper === "NON" || upper === "NOT" || word === "ليس") {
          tokens.push({ type: "OP", value: "NOT" });
        } else if (upper === "VRAI" || upper === "TRUE" || word === "صحيح") {
          tokens.push({ type: "BOOL", value: true });
        } else if (upper === "FAUX" || upper === "FALSE" || word === "خطأ") {
          tokens.push({ type: "BOOL", value: false });
        } else {
          tokens.push({ type: "IDENT", value: word });
        }
        continue;
      }

      throw new Error(msg("errUnknownChar", ch));
    }

    return tokens;
  }

  function callBuiltin(name, args) {
    const key = name.toUpperCase();
    switch (key) {
      case "SQRT":
      case "RACINE":
      case "جذر": {
        const n = Number(args[0]);
        if (n < 0) throw new Error(msg("errNegSqrt"));
        return Math.sqrt(n);
      }
      case "ABS":
      case "قيمة_مطلقة":
        return Math.abs(Number(args[0]));
      case "INT":
      case "ENT":
      case "TRUNC":
        return Math.trunc(Number(args[0]));
      case "ROUND":
      case "ARRONDI":
        return Math.round(Number(args[0]));
      case "RANDOM":
      case "ALEA":
        if (args.length === 1) return Math.floor(Math.random() * Number(args[0]));
        if (args.length >= 2) {
          const min = Number(args[0]);
          const max = Number(args[1]);
          return Math.floor(Math.random() * (max - min + 1)) + min;
        }
        return Math.random();
      case "LEN":
      case "LONGUEUR":
      case "طول":
        return String(args[0] ?? "").length;
      default:
        throw new Error(msg("errUnknownFn", name));
    }
  }

  function evaluateExpression(exprStr, env) {
    const trimmed = (exprStr || "").trim();
    if (!trimmed) throw new Error(msg("errEmptyExpr"));
    const tokens = tokenize(trimmed);
    let pos = 0;

    function peek() {
      return tokens[pos];
    }
    function consume() {
      return tokens[pos++];
    }

    function parseOr() {
      let left = parseAnd();
      while (peek() && peek().type === "OP" && peek().value === "OR") {
        consume();
        const right = parseAnd();
        left = Boolean(left) || Boolean(right);
      }
      return left;
    }

    function parseAnd() {
      let left = parseEquality();
      while (peek() && peek().type === "OP" && peek().value === "AND") {
        consume();
        const right = parseEquality();
        left = Boolean(left) && Boolean(right);
      }
      return left;
    }

    function parseEquality() {
      let left = parseComparison();
      while (peek() && peek().type === "OP" && ["=", "==", "<>", "!="].includes(peek().value)) {
        const op = consume().value;
        const right = parseComparison();
        if (op === "=" || op === "==") left = left == right;
        else left = left != right;
      }
      return left;
    }

    function parseComparison() {
      let left = parseAddSub();
      while (peek() && peek().type === "OP" && ["<", ">", "<=", ">=", "=<", "=>"].includes(peek().value)) {
        const op = consume().value;
        const right = parseAddSub();
        // Note: 0 =< a means 0 <= a (a >= 0), and 0 => a means 0 >= a (a <= 0)
        if (op === "<") left = left < right;
        else if (op === ">") left = left > right;
        else if (op === "<=" || op === "=<") left = left <= right;
        else if (op === ">=" || op === "=>") left = left >= right;
      }
      return left;
    }

    function parseAddSub() {
      let left = parseMulDiv();
      while (peek() && peek().type === "OP" && (peek().value === "+" || peek().value === "-" || peek().value === "&")) {
        const op = consume().value;
        const right = parseMulDiv();
        if (op === "&") {
          left = String(left) + String(right);
        } else if (op === "+") {
          if (typeof left === "string" || typeof right === "string") {
            left = String(left) + String(right);
          } else {
            left = Number(left) + Number(right);
          }
        } else {
          left = Number(left) - Number(right);
        }
      }
      return left;
    }

    function parseMulDiv() {
      let left = parsePower();
      while (peek() && peek().type === "OP" && ["*", "/", "\\", "%", "MOD", "DIV"].includes(peek().value)) {
        const op = consume().value;
        const right = parsePower();
        if (op === "*") {
          left = Number(left) * Number(right);
        } else if (op === "/") {
          if (Number(right) === 0) throw new Error(msg("errDivZero"));
          left = Number(left) / Number(right);
        } else if (op === "DIV" || op === "\\") {
          if (Number(right) === 0) throw new Error(msg("errDivZero"));
          left = Math.trunc(Number(left) / Number(right));
        } else {
          if (Number(right) === 0) throw new Error(msg("errModZero"));
          left = Number(left) % Number(right);
        }
      }
      return left;
    }

    function parsePower() {
      let left = parseUnary();
      if (peek() && peek().type === "OP" && (peek().value === "^" || peek().value === "**")) {
        consume();
        const right = parsePower();
        left = Math.pow(Number(left), Number(right));
      }
      return left;
    }

    function parseUnary() {
      if (peek() && peek().type === "OP") {
        if (peek().value === "-") {
          consume();
          return -Number(parseUnary());
        }
        if (peek().value === "+") {
          consume();
          return +Number(parseUnary());
        }
        if (peek().value === "NOT") {
          consume();
          return !Boolean(parseUnary());
        }
      }
      return parsePrimary();
    }

    function parsePrimary() {
      const tok = peek();
      if (!tok) throw new Error(msg("errUnexpectedEnd"));

      if (tok.type === "NUMBER" || tok.type === "STRING" || tok.type === "BOOL") {
        consume();
        return tok.value;
      }

      if (tok.type === "LPAREN") {
        consume();
        const val = parseOr();
        if (!peek() || peek().type !== "RPAREN") {
          throw new Error(msg("errUnclosedParen"));
        }
        consume();
        return val;
      }

      if (tok.type === "IDENT") {
        consume();
        if (peek() && peek().type === "LPAREN") {
          consume();
          const args = [];
          if (peek() && peek().type !== "RPAREN") {
            args.push(parseOr());
            while (peek() && peek().type === "COMMA") {
              consume();
              args.push(parseOr());
            }
          }
          if (!peek() || peek().type !== "RPAREN") {
            throw new Error(msg("errUnclosedFnParen"));
          }
          consume();
          return callBuiltin(tok.value, args);
        }

        if (Object.prototype.hasOwnProperty.call(env, tok.value)) {
          return env[tok.value];
        }
        const matchKey = Object.keys(env).find((k) => k.toLowerCase() === tok.value.toLowerCase());
        if (matchKey !== undefined) {
          return env[matchKey];
        }
        throw new Error(msg("errUndefVar", `'${tok.value}'`));
      }

      throw new Error(msg("errUnexpectedTok", tok.value));
    }

    const result = parseOr();
    if (pos < tokens.length) {
      throw new Error(msg("errTrailingTok", tokens[pos].value));
    }
    return result;
  }

  function parseAssignment(text) {
    const cleaned = (text || "").trim();
    let inQuote = null;
    for (let i = 0; i < cleaned.length; i++) {
      const ch = cleaned[i];
      if (inQuote) {
        if (ch === inQuote) inQuote = null;
        continue;
      }
      if (ch === '"' || ch === "'") {
        inQuote = ch;
        continue;
      }
      if (ch === "←" || ch === "=") {
        const varName = cleaned.slice(0, i).trim();
        const expr = cleaned.slice(i + 1).trim();
        validateVarName(varName);
        return { varName, expr };
      }
      if (cleaned.slice(i, i + 2) === "<-") {
        const varName = cleaned.slice(0, i).trim();
        const expr = cleaned.slice(i + 2).trim();
        validateVarName(varName);
        return { varName, expr };
      }
    }
    throw new Error(msg("errAssignSyntax"));
  }

  function validateVarName(name) {
    if (!name || !/^[\p{L}_][\p{L}\p{N}_]*$/u.test(name)) {
      throw new Error(msg("errInvalidVar", `'${name}'`));
    }
  }

  function parseVarList(text) {
    let cleaned = (text || "").trim();
    cleaned = cleaned.replace(/^(اقرأ|قراءة|LIRE|READ)\s+/i, "");
    const parts = cleaned
      .split(/[,،]/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length === 0) throw new Error(msg("errNeedVar"));
    parts.forEach(validateVarName);
    return parts;
  }

  function splitOutputItems(text) {
    let cleaned = (text || "").trim();
    cleaned = cleaned.replace(/^(اكتب|أظهر|إخراج|ÉCRIRE|ECRIRE|ÉCRIT|ECRIT|AFFICHER|WRITE)\s+/i, "");
    if (!cleaned) return [];
    const items = [];
    let current = "";
    let inQuote = null;
    let depth = 0;

    for (let i = 0; i < cleaned.length; i++) {
      const ch = cleaned[i];
      if (inQuote) {
        current += ch;
        if (ch === inQuote && cleaned[i - 1] !== "\\") inQuote = null;
        continue;
      }
      if (ch === '"' || ch === "'") {
        inQuote = ch;
        current += ch;
        continue;
      }
      if (ch === "(") depth++;
      else if (ch === ")") depth = Math.max(0, depth - 1);

      if ((ch === "," || ch === "،") && depth === 0) {
        if (current.trim()) items.push(current.trim());
        current = "";
        continue;
      }
      current += ch;
    }
    if (current.trim()) items.push(current.trim());
    return items;
  }

  function evaluateOutput(text, env) {
    const items = splitOutputItems(text);
    if (items.length === 0) return "";
    return items
      .map((item) => {
        const val = evaluateExpression(item, env);
        if (typeof val === "number" && !Number.isInteger(val)) {
          return Number(val.toFixed(6)).toString();
        }
        if (typeof val === "boolean") {
          return val ? msg("errBoolTrue") : msg("errBoolFalse");
        }
        return String(val);
      })
      .join("");
  }

  function cleanCondition(text) {
    return (text || "")
      .trim()
      .replace(/^(إذا\s+كان|طالما|كرر\s+حتى|حتى|SI|TANT\s+QUE|JUSQU['’]?A|JUSQU['’]?À)\s+/i, "")
      .replace(/\s+(فإن|افعل|ALORS|FAIRE|\?)\s*$/i, "")
      .trim();
  }

  function parseForHeader(text) {
    const cleaned = (text || "").trim().replace(/^(من\s+أجل|POUR|FOR)\s+/i, "").trim();
    const m = cleaned.match(/^([\p{L}_][\p{L}\p{N}_]*)\s*(?:←|<-|=|\s+DE\s+)\s*(.+?)\s*(?:\.\.|à|À|\s+A\s+|\s+إلى\s+|\s+TO\s+)\s*(.+?)(?:\s+(?:pas|خطوة|STEP)\s+(.+))?$/iu);
    if (!m) {
      throw new Error(msg("errForSyntax"));
    }
    return {
      varName: m[1].trim(),
      startExpr: m[2].trim(),
      endExpr: m[3].trim(),
      stepExpr: m[4] ? m[4].trim() : "1"
    };
  }

  function parseUserTypedValue(raw) {
    const trimmed = raw.trim();
    if (trimmed === "") return "";
    if (!Number.isNaN(Number(trimmed))) {
      return Number(trimmed);
    }
    const low = trimmed.toLowerCase();
    if (low === "true" || low === "vrai" || trimmed === "صحيح") return true;
    if (low === "false" || low === "faux" || trimmed === "خطأ") return false;
    return raw;
  }

  return {
    evaluateExpression,
    parseAssignment,
    parseVarList,
    evaluateOutput,
    cleanCondition,
    parseForHeader,
    parseUserTypedValue
  };
})();
