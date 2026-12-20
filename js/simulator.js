/* Step-by-Step & Continuous Execution VM for LARP Flowcharts
 * Includes Pedagogical Step Explanations & Breakpoint Support.
 */
window.LarpSimulator = (function () {
  const MAX_STEPS = 5000;

  function formatVal(val) {
    if (typeof val === "number" && !Number.isInteger(val)) {
      return Number(val.toFixed(6)).toString();
    }
    if (typeof val === "boolean") {
      return val ? window.LarpI18n.t("errBoolTrue") : window.LarpI18n.t("errBoolFalse");
    }
    return String(val);
  }

  function createSession(program, callbacks) {
    const t = window.LarpI18n.t;
    const parser = window.LarpParser;

    const state = {
      status: "idle", // idle | running | waiting_input | paused | breakpoint | done | stopped | error
      phase: "start",
      stack: [{ list: program.body, index: 0 }],
      env: {},
      lastChangedVar: null,
      activeNodeId: null,
      stepCount: 0,
      lastExplanation: "",
      pendingInputs: [],
      pendingInputFrame: null,
      skipBreakpointNodeId: null,
      timerId: null,
      speedMs: 420
    };

    function notify(event, payload) {
      if (callbacks && callbacks.onUpdate) {
        callbacks.onUpdate(event, payload, getSnapshot());
      }
    }

    function getSnapshot() {
      return {
        status: state.status,
        activeNodeId: state.activeNodeId,
        env: { ...state.env },
        lastChangedVar: state.lastChangedVar,
        stepCount: state.stepCount,
        explanation: state.lastExplanation,
        pendingVar: state.pendingInputs.length > 0 ? state.pendingInputs[0] : null
      };
    }

    function clearTimer() {
      if (state.timerId !== null) {
        clearTimeout(state.timerId);
        state.timerId = null;
      }
    }

    function unwindFinishedFrames() {
      while (state.stack.length > 0) {
        const top = state.stack[state.stack.length - 1];
        if (top.index < top.list.length) {
          return true;
        }
        state.stack.pop();
      }
      return false;
    }

    function stepOnce(respectBreakpoints) {
      if (["done", "stopped", "error", "waiting_input"].includes(state.status)) {
        return false;
      }

      state.lastChangedVar = null;

      if (state.phase === "start") {
        state.phase = "body";
        state.activeNodeId = "__start__";
        state.stepCount++;
        state.lastExplanation = t("expStart");
        notify("log", { kind: "info", text: t("msgStarted") });
        return true;
      }

      if (state.phase === "end") {
        state.status = "done";
        state.activeNodeId = null;
        state.lastExplanation = t("expEnd");
        clearTimer();
        notify("log", { kind: "success", text: t("msgFinished") });
        notify("status", null);
        return false;
      }

      if (!unwindFinishedFrames()) {
        state.phase = "end";
        state.activeNodeId = "__end__";
        state.stepCount++;
        state.lastExplanation = t("expEnd");
        notify("step", null);
        return true;
      }

      if (state.stepCount >= MAX_STEPS) {
        state.status = "error";
        state.lastExplanation = t("msgLoopLimit");
        clearTimer();
        notify("log", { kind: "error", text: t("msgLoopLimit") });
        notify("status", null);
        return false;
      }

      const top = state.stack[state.stack.length - 1];
      const node = top.list[top.index];

      // Breakpoint check when running continuously
      if (respectBreakpoints && node.breakpoint && state.skipBreakpointNodeId !== node.id) {
        state.activeNodeId = node.id;
        state.status = "breakpoint";
        state.skipBreakpointNodeId = node.id;
        state.lastExplanation = t("expBreakpoint");
        clearTimer();
        notify("status", null);
        return false;
      }
      state.skipBreakpointNodeId = null;

      state.activeNodeId = node.id;
      state.stepCount++;

      try {
        const isForStruct = node.type === "while" && (node.loopKind || "while") === "for";
        if (!isForStruct && !(node.text || "").trim()) {
          throw new Error(t("msgEmptyBlockError"));
        }

        if (node.type === "input") {
          const vars = parser.parseVarList(node.text);
          state.pendingInputs = vars.slice();
          state.pendingInputFrame = top;
          state.status = "waiting_input";
          state.lastExplanation = t("expReadAsk", { var: state.pendingInputs[0] });
          clearTimer();
          notify("need_input", { varName: state.pendingInputs[0] });
          return false;
        }

        if (node.type === "output") {
          const outText = parser.evaluateOutput(node.text, state.env);
          top.index++;
          state.lastExplanation = t("expOutput", { out: outText });
          notify("log", { kind: "output", text: outText });
          return true;
        }

        if (node.type === "assign") {
          const { varName, expr } = parser.parseAssignment(node.text);
          const hadOld = Object.prototype.hasOwnProperty.call(state.env, varName);
          const oldVal = state.env[varName];
          const val = parser.evaluateExpression(expr, state.env);
          state.env[varName] = val;
          state.lastChangedVar = varName;
          top.index++;
          state.lastExplanation = hadOld
            ? t("expAssignUpdate", { var: varName, expr, old: formatVal(oldVal), val: formatVal(val) })
            : t("expAssign", { var: varName, expr, val: formatVal(val) });
          notify("step", null);
          return true;
        }

        if (node.type === "if") {
          const condExpr = parser.cleanCondition(node.text);
          const result = Boolean(parser.evaluateExpression(condExpr, state.env));
          const isSingle = node.branchMode === "single-right" || node.branchMode === "single-left";
          top.index++;
          if (result) {
            state.stack.push({ list: node.yes, index: 0 });
          } else if (!isSingle) {
            state.stack.push({ list: node.no, index: 0 });
          }
          state.lastExplanation = t(result ? "expIfTrue" : "expIfFalse", { cond: node.text });
          notify("log", {
            kind: "trace",
            text: `${node.text} ${result ? t("msgBranchYes") : t("msgBranchNo")}`
          });
          return true;
        }

        if (node.type === "while") {
          const kind = node.loopKind || "while";

          if (kind === "until") {
            if (!top._awaitingUntilTest) {
              top._awaitingUntilTest = true;
              state.stack.push({ list: node.body, index: 0 });
              state.lastExplanation = t("expUntilStart");
              notify("step", null);
              return true;
            }
            const condExpr = parser.cleanCondition(node.text);
            const result = Boolean(parser.evaluateExpression(condExpr, state.env));
            if (result) {
              top._awaitingUntilTest = false;
              top.index++;
              state.lastExplanation = t("expUntilTrue", { cond: node.text });
              notify("log", { kind: "trace", text: `${node.text} ${t("msgBranchYes")}` });
            } else {
              state.stack.push({ list: node.body, index: 0 });
              state.lastExplanation = t("expUntilFalse", { cond: node.text });
              notify("log", { kind: "trace", text: `${node.text} ${t("msgBranchNo")}` });
            }
            return true;
          }

          if (kind === "for") {
            if (!top._forState) {
              let varName, startExpr, endExpr, stepExpr;
              if (node.forVar !== undefined || node.forInit !== undefined || node.forEnd !== undefined) {
                varName = (node.forVar || "").trim();
                startExpr = (node.forInit || "").trim();
                endExpr = (node.forEnd || "").trim();
                stepExpr = (node.forStep || "1").trim() || "1";
                if (!varName || !startExpr || !endExpr) {
                  throw new Error(t("msgEmptyBlockError"));
                }
              } else {
                const parsed = parser.parseForHeader(node.text);
                varName = parsed.varName;
                startExpr = parsed.startExpr;
                endExpr = parsed.endExpr;
                stepExpr = parsed.stepExpr;
              }
              const startVal = Number(parser.evaluateExpression(startExpr, state.env));
              const endVal = Number(parser.evaluateExpression(endExpr, state.env));
              const stepVal = Number(parser.evaluateExpression(stepExpr, state.env));
              if (Number.isNaN(startVal) || Number.isNaN(endVal) || Number.isNaN(stepVal) || stepVal === 0) {
                throw new Error(t("errForInvalidValues"));
              }
              state.env[varName] = startVal;
              state.lastChangedVar = varName;
              const ok = stepVal > 0 ? startVal <= endVal : startVal >= endVal;
              if (ok) {
                top._forState = { varName, endVal, stepVal };
                state.stack.push({ list: node.body, index: 0 });
                state.lastExplanation = t("expForInitTrue", { var: varName, val: startVal, end: endVal });
                notify("log", { kind: "trace", text: `${varName} = ${startVal} ${t("msgBranchYes")}` });
              } else {
                top.index++;
                state.lastExplanation = t("expForInitFalse", { var: varName, val: startVal, end: endVal });
                notify("log", { kind: "trace", text: `${node.text} ${t("msgBranchNo")}` });
              }
              return true;
            }

            const fs = top._forState;
            const nextVal = Number(state.env[fs.varName]) + fs.stepVal;
            state.env[fs.varName] = nextVal;
            state.lastChangedVar = fs.varName;
            const ok = fs.stepVal > 0 ? nextVal <= fs.endVal : nextVal >= fs.endVal;
            if (ok) {
              state.stack.push({ list: node.body, index: 0 });
              state.lastExplanation = t("expForNextTrue", {
                var: fs.varName,
                val: nextVal,
                step: fs.stepVal,
                end: fs.endVal
              });
              notify("log", { kind: "trace", text: `${fs.varName} = ${nextVal} ${t("msgBranchYes")}` });
            } else {
              top._forState = null;
              top.index++;
              state.lastExplanation = t("expForNextFalse", { var: fs.varName, val: nextVal, end: fs.endVal });
              notify("log", { kind: "trace", text: `${fs.varName} = ${nextVal} ${t("msgBranchNo")}` });
            }
            return true;
          }

          // Default: while (Tant que)
          const condExpr = parser.cleanCondition(node.text);
          const result = Boolean(parser.evaluateExpression(condExpr, state.env));
          if (result) {
            state.stack.push({ list: node.body, index: 0 });
            state.lastExplanation = t("expWhileTrue", { cond: node.text });
            notify("log", { kind: "trace", text: `${node.text} ${t("msgBranchYes")}` });
          } else {
            top.index++;
            state.lastExplanation = t("expWhileFalse", { cond: node.text });
            notify("log", { kind: "trace", text: `${node.text} ${t("msgBranchNo")}` });
          }
          return true;
        }
      } catch (err) {
        state.status = "error";
        state.lastExplanation = err.message || String(err);
        clearTimer();
        notify("log", { kind: "error", text: `❌ ${err.message || err}` });
        notify("status", null);
        return false;
      }

      return false;
    }

    function runLoop(autoContinue) {
      if (!autoContinue) return;
      clearTimer();
      state.status = "running";
      notify("status", null);

      function tick() {
        if (state.status !== "running") return;
        const cont = stepOnce(true);
        if (cont && state.status === "running") {
          state.timerId = setTimeout(tick, state.speedMs);
        }
      }

      tick();
    }

    function submitInput(rawValue, resumeRun) {
      if (state.status !== "waiting_input" || state.pendingInputs.length === 0) return;
      const varName = state.pendingInputs.shift();
      const parsed = parser.parseUserTypedValue(rawValue);
      state.env[varName] = parsed;
      state.lastChangedVar = varName;
      state.lastExplanation = t("expReadDone", { var: varName, val: formatVal(parsed) });
      notify("log", { kind: "input", text: `${varName} ← ${parsed}` });

      if (state.pendingInputs.length > 0) {
        state.lastExplanation = t("expReadAsk", { var: state.pendingInputs[0] });
        notify("need_input", { varName: state.pendingInputs[0] });
        return;
      }

      if (state.pendingInputFrame) {
        state.pendingInputFrame.index++;
      }
      state.pendingInputFrame = null;

      if (resumeRun) {
        runLoop(true);
      } else {
        state.status = "paused";
        notify("status", null);
      }
    }

    function step() {
      clearTimer();
      state.status = "paused";
      stepOnce(false);
      notify("status", null);
    }

    function run() {
      runLoop(true);
    }

    function stop() {
      clearTimer();
      if (state.status !== "done") {
        state.status = "stopped";
        state.activeNodeId = null;
        clearTimer();
        notify("log", { kind: "warn", text: t("msgAborted") });
        notify("status", null);
      }
    }

    return {
      run,
      step,
      stop,
      submitInput,
      getSnapshot
    };
  }

  return { createSession };
})();
