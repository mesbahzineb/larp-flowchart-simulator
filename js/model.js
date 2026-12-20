/* Structured Flowchart AST Model, History (Undo/Redo), Variable Type Inference, and Pseudo-code Generator */
window.LarpModel = (function () {
  let idCounter = 1;
  function nextId() {
    return "n" + idCounter++;
  }

  function ensureIdCounterAbove(tree) {
    function walk(list) {
      for (const node of list) {
        if (node.id && /^n\d+$/.test(node.id)) {
          const num = parseInt(node.id.slice(1), 10);
          if (num >= idCounter) idCounter = num + 1;
        }
        if (node.type === "if") {
          walk(node.yes || []);
          walk(node.no || []);
        } else if (node.type === "while") {
          walk(node.body || []);
        }
      }
    }
    walk(tree.body || []);
  }

  function createNode(type, presetText, options) {
    const opts = options || {};
    const text = presetText !== undefined ? presetText : "";
    const node = { id: nextId(), type, text };
    if (type === "if") {
      node.branchMode = opts.branchMode || "left-yes";
      node.yes = [];
      node.no = [];
    } else if (type === "while") {
      node.loopShape = opts.loopShape || "hexagon";
      node.loopKind = opts.loopKind || "while";
      node.loopSide = opts.loopSide || "right";
      if (node.loopKind === "for") {
        node.forVar = "";
        node.forInit = "";
        node.forEnd = "";
        node.forStep = "1";
      }
      node.body = [];
    }
    return node;
  }

  function hydrateList(rawList) {
    return (rawList || []).map((item) => {
      const node = {
        id: item.id || nextId(),
        type: item.type,
        text: item.text || "",
        breakpoint: Boolean(item.breakpoint)
      };
      if (item.type === "if") {
        node.branchMode = item.branchMode || "left-yes";
        node.yes = hydrateList(item.yes);
        node.no = hydrateList(item.no);
      } else if (item.type === "while") {
        node.loopShape = item.loopShape || "hexagon";
        node.loopKind = item.loopKind || "while";
        node.loopSide = item.loopSide || "right";
        if (item.forVar !== undefined) node.forVar = item.forVar;
        if (item.forInit !== undefined) node.forInit = item.forInit;
        if (item.forEnd !== undefined) node.forEnd = item.forEnd;
        if (item.forStep !== undefined) node.forStep = item.forStep;
        node.body = hydrateList(item.body);
      }
      return node;
    });
  }

  function createEmptyProgram(name) {
    return {
      name: name || "Algorithme_1",
      varTypes: {},
      body: []
    };
  }

  function cloneProgram(prog) {
    const copy = JSON.parse(JSON.stringify(prog));
    if (!copy.varTypes) copy.varTypes = {};
    return copy;
  }

  function findNodeById(list, nodeId) {
    for (let i = 0; i < list.length; i++) {
      const n = list[i];
      if (n.id === nodeId) {
        return { node: n, list, index: i };
      }
      if (n.type === "if") {
        const resYes = findNodeById(n.yes, nodeId);
        if (resYes) return resYes;
        const resNo = findNodeById(n.no, nodeId);
        if (resNo) return resNo;
      } else if (n.type === "while") {
        const resBody = findNodeById(n.body, nodeId);
        if (resBody) return resBody;
      }
    }
    return null;
  }

  function findTargetList(program, parentId, branch) {
    if (!parentId || parentId === "root") {
      return program.body;
    }
    const found = findNodeById(program.body, parentId);
    if (!found) return null;
    const parent = found.node;
    if (parent.type === "if") {
      return branch === "no" ? parent.no : parent.yes;
    }
    if (parent.type === "while") {
      return parent.body;
    }
    return null;
  }

  function insertNodeAt(program, parentId, branch, index, newNode) {
    const targetList = findTargetList(program, parentId, branch);
    if (!targetList) return false;
    const idx = Math.max(0, Math.min(index, targetList.length));
    targetList.splice(idx, 0, newNode);
    return true;
  }

  function deleteNodeById(program, nodeId) {
    const found = findNodeById(program.body, nodeId);
    if (!found) return false;
    found.list.splice(found.index, 1);
    return true;
  }

  function moveNode(program, nodeId, delta) {
    const found = findNodeById(program.body, nodeId);
    if (!found) return false;
    const targetIdx = found.index + delta;
    if (targetIdx < 0 || targetIdx >= found.list.length) return false;
    const [item] = found.list.splice(found.index, 1);
    found.list.splice(targetIdx, 0, item);
    return true;
  }

  function collectVariables(program) {
    const vars = new Set();
    function walk(list) {
      for (const n of list) {
        if (n.type === "input") {
          try {
            window.LarpParser.parseVarList(n.text).forEach((v) => vars.add(v));
          } catch (_) {}
        } else if (n.type === "assign") {
          try {
            const { varName } = window.LarpParser.parseAssignment(n.text);
            if (varName) vars.add(varName);
          } catch (_) {}
        } else if (n.type === "if") {
          walk(n.yes);
          walk(n.no);
        } else if (n.type === "while") {
          if (n.loopKind === "for") {
            if (n.forVar && n.forVar.trim()) {
              vars.add(n.forVar.trim());
            } else {
              try {
                const parsed = window.LarpParser.parseForHeader(n.text);
                if (parsed.varName) vars.add(parsed.varName);
              } catch (_) {}
            }
          }
          walk(n.body);
        }
      }
    }
    walk(program.body);
    return Array.from(vars);
  }

  function inferVariableTypes(program) {
    const vars = collectVariables(program);
    const inferred = {};
    const overrides = program.varTypes || {};

    function mark(name, typeKey, priority) {
      if (!name) return;
      const cur = inferred[name];
      if (!cur || priority > cur.priority) {
        inferred[name] = { typeKey, priority };
      }
    }

    function analyzeText(list) {
      for (const n of list) {
        const txt = (n.text || "").trim();
        if (n.type === "assign" && txt) {
          try {
            const { varName, expr } = window.LarpParser.parseAssignment(txt);
            if (/["']/.test(expr)) {
              mark(varName, "string", 4);
            } else if (/\b(VRAI|FAUX|TRUE|FALSE|ET|OU|NON|AND|OR|NOT)\b|=<|=>|<=|>=|<>|!=/i.test(expr) || /^(صحيح|خطأ)$/.test(expr)) {
              mark(varName, "bool", 4);
            } else if (/\/|\d+\.\d+|\b(SQRT|RACINE)\b/i.test(expr) || txt.includes("جذر")) {
              mark(varName, "real", 3);
            } else if (/\b(MOD|DIV|ENT|INT|ROUND|ARRONDI|ALEA|RANDOM)\b|%/i.test(expr) || /^\d+$/.test(expr)) {
              mark(varName, "int", 2);
            } else {
              mark(varName, "real", 1);
            }
          } catch (_) {}
        } else if (n.type === "while") {
          if (n.loopKind === "for") {
            if (n.forVar && n.forVar.trim()) {
              mark(n.forVar.trim(), "int", 4);
            } else if (txt) {
              try {
                const { varName } = window.LarpParser.parseForHeader(txt);
                mark(varName, "int", 4);
              } catch (_) {}
            }
          }
          analyzeText(n.body);
        } else if (n.type === "if") {
          analyzeText(n.yes);
          analyzeText(n.no);
        }
        // Check MOD / DIV / % usage anywhere on existing variables
        if (/\b(MOD|DIV)\b|%/i.test(txt)) {
          vars.forEach((v) => {
            if (new RegExp(`(^|[^\\p{L}\\p{N}_])${v}([^\\p{L}\\p{N}_]|$)`, "u").test(txt)) {
              mark(v, "int", 2);
            }
          });
        }
      }
    }

    analyzeText(program.body);

    return vars.map((name) => {
      const typeKey = overrides[name] || (inferred[name] ? inferred[name].typeKey : "real");
      return { name, typeKey };
    });
  }

  function generatePseudocode(program) {
    const t = window.LarpI18n.t;
    const varEntries = inferVariableTypes(program);
    const lines = [];
    lines.push(`${t("pseudoHeader")} ${program.name || "SansNom"} ;`);

    if (varEntries.length > 0) {
      lines.push(`${t("pseudoVars")} :`);
      // Group variables by type in order of first appearance
      const typeOrder = ["int", "real", "string", "bool"];
      const groups = { int: [], real: [], string: [], bool: [] };
      varEntries.forEach((entry) => {
        if (!groups[entry.typeKey]) groups[entry.typeKey] = [];
        groups[entry.typeKey].push(entry.name);
      });
      const typeLabels = {
        int: t("algoTypeInt"),
        real: t("algoTypeReal"),
        string: t("algoTypeString"),
        bool: t("algoTypeBool")
      };
      typeOrder.forEach((tk) => {
        if (groups[tk].length > 0) {
          lines.push(`  ${groups[tk].join(", ")} : ${typeLabels[tk]} ;`);
        }
      });
    }

    lines.push(t("pseudoBegin"));

    function emit(list, indent) {
      const pad = "  ".repeat(indent);
      for (const n of list) {
        const txt = (n.text || "").trim() || "...";
        if (n.type === "input") {
          lines.push(`${pad}${t("algoRead")}(${txt}) ;`);
        } else if (n.type === "output") {
          lines.push(`${pad}${t("algoWrite")}(${txt}) ;`);
        } else if (n.type === "assign") {
          lines.push(`${pad}${txt} ;`);
        } else if (n.type === "if") {
          const isSingle = n.branchMode === "single-right" || n.branchMode === "single-left";
          lines.push(`${pad}${t("pseudoIf")} (${txt}) ${t("pseudoThen")}`);
          emit(n.yes, indent + 1);
          if (!isSingle && n.no && n.no.length > 0) {
            lines.push(`${pad}${t("pseudoElse")}`);
            emit(n.no, indent + 1);
          }
          lines.push(`${pad}${t("pseudoEndIf")}`);
        } else if (n.type === "while") {
          if (n.loopKind === "until") {
            lines.push(`${pad}${t("pseudoRepeat")}`);
            emit(n.body, indent + 1);
            lines.push(`${pad}${t("pseudoUntil")} (${txt}) ;`);
          } else if (n.loopKind === "for") {
            lines.push(`${pad}${t("pseudoFor")} ${txt} ${t("pseudoDo")}`);
            emit(n.body, indent + 1);
            lines.push(`${pad}${t("pseudoEndFor")}`);
          } else {
            lines.push(`${pad}${t("pseudoWhile")} (${txt}) ${t("pseudoDo")}`);
            emit(n.body, indent + 1);
            lines.push(`${pad}${t("pseudoEndWhile")}`);
          }
        }
      }
    }

    emit(program.body, 1);
    lines.push(t("pseudoEnd"));
    return lines.join("\n");
  }

  function cloneSubtreeWithNewIds(node) {
    const copy = JSON.parse(JSON.stringify(node));
    function reassign(n) {
      n.id = nextId();
      if (n.type === "if") {
        (n.yes || []).forEach(reassign);
        (n.no || []).forEach(reassign);
      } else if (n.type === "while") {
        (n.body || []).forEach(reassign);
      }
    }
    reassign(copy);
    return copy;
  }

  function insertNodeAfter(program, targetNodeId, newNode) {
    const found = findNodeById(program.body, targetNodeId);
    if (!found) return false;
    found.list.splice(found.index + 1, 0, newNode);
    return true;
  }

  function createHistory(initialProgram) {
    let undoStack = [];
    let redoStack = [];
    let current = cloneProgram(initialProgram);
    ensureIdCounterAbove(current);

    return {
      get() {
        return current;
      },
      commit(nextProgram) {
        undoStack.push(cloneProgram(current));
        if (undoStack.length > 60) undoStack.shift();
        current = cloneProgram(nextProgram);
        redoStack = [];
      },
      canUndo() {
        return undoStack.length > 0;
      },
      canRedo() {
        return redoStack.length > 0;
      },
      undo() {
        if (!undoStack.length) return null;
        redoStack.push(cloneProgram(current));
        current = undoStack.pop();
        return current;
      },
      redo() {
        if (!redoStack.length) return null;
        undoStack.push(cloneProgram(current));
        current = redoStack.pop();
        return current;
      }
    };
  }

  return {
    createNode,
    hydrateList,
    createEmptyProgram,
    cloneProgram,
    cloneSubtreeWithNewIds,
    findNodeById,
    insertNodeAt,
    insertNodeAfter,
    deleteNodeById,
    moveNode,
    collectVariables,
    inferVariableTypes,
    generatePseudocode,
    createHistory
  };
})();
