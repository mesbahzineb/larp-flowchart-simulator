/* Deterministic SVG Layout Engine & Renderer for Structured LARP Flowcharts
 * Supports LARP Diamond orientations (V/F left, right, single-branch)
 * and LARP Hexagon / Diamond loops (While, Until, Divided-Hexagon For).
 */
window.LarpRenderer = (function () {
  const SVG_NS = "http://www.w3.org/2000/svg";

  const CFG = {
    TERM_W: 148,
    TERM_H: 44,
    NODE_MIN_W: 184,
    NODE_MAX_W: 270,
    NODE_H: 52,
    DIAMOND_W: 186,
    DIAMOND_H: 76,
    HEX_W: 196,
    HEX_H: 66,
    HEX_SLANT: 22,
    V_GAP: 42,
    BRANCH_GAP: 44,
    LOOP_SIDE_PAD: 38,
    PAD_X: 60,
    PAD_Y: 36
  };

  function el(tag, attrs, parent) {
    const node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v !== undefined && v !== null) node.setAttribute(k, String(v));
      }
    }
    if (parent) parent.appendChild(node);
    return node;
  }

  function estimateTextWidth(text) {
    return (text || "").length * 7.8 + 44;
  }

  function getNodeWidth(node) {
    const label = node.text || window.LarpI18n.t("placeholderEmptyNode");
    return Math.max(CFG.NODE_MIN_W, Math.min(CFG.NODE_MAX_W, estimateTextWidth(label)));
  }

  function truncateLabel(text, maxChars) {
    const s = (text || "").trim();
    if (s.length <= maxChars) return s;
    return s.slice(0, maxChars - 1) + "…";
  }

  function measureSequence(list) {
    if (!list || list.length === 0) {
      return {
        items: [],
        height: CFG.V_GAP,
        leftExtent: 44,
        rightExtent: 44
      };
    }

    const items = [];
    let totalH = CFG.V_GAP;
    let maxLeft = 44;
    let maxRight = 44;

    for (const node of list) {
      const m = measureNode(node);
      items.push(m);
      totalH += m.height + CFG.V_GAP;
      if (m.leftExtent > maxLeft) maxLeft = m.leftExtent;
      if (m.rightExtent > maxRight) maxRight = m.rightExtent;
    }

    return {
      items,
      height: totalH,
      leftExtent: maxLeft,
      rightExtent: maxRight
    };
  }

  function measureNode(node) {
    if (node.type === "if") {
      const mode = node.branchMode || "right-yes";
      const dw = Math.max(CFG.DIAMOND_W, Math.min(230, estimateTextWidth(node.text) + 28));
      const dh = CFG.DIAMOND_H;

      // Single-branch selection (LARP Modèles Row 1 #6 & Row 2 #1)
      if (mode === "single-right" || mode === "single-left") {
        const yesM = measureSequence(node.yes);
        const branchOnRight = mode === "single-right";
        const dxBranch = branchOnRight
          ? +Math.max(dw / 2 + 44, yesM.leftExtent + CFG.BRANCH_GAP)
          : -Math.max(dw / 2 + 44, yesM.rightExtent + CFG.BRANCH_GAP);

        const leftExtent = branchOnRight
          ? dw / 2 + 20
          : Math.max(dw / 2 + 20, -dxBranch + yesM.leftExtent);
        const rightExtent = branchOnRight
          ? Math.max(dw / 2 + 20, dxBranch + yesM.rightExtent)
          : dw / 2 + 20;

        const branchDrop = 26;
        const mergePad = 20;
        const totalH = dh / 2 + branchDrop + yesM.height + mergePad;

        return {
          node,
          mode,
          isSingle: true,
          branchOnRight,
          dw,
          dh,
          yesM,
          dxBranch,
          branchDrop,
          mergePad,
          height: totalH,
          leftExtent,
          rightExtent
        };
      }

      // Full two-branch Si / Sinon (LARP Modèles Row 2 #2 & #3)
      const leftIsYes = mode === "left-yes";
      const yesM = measureSequence(node.yes);
      const noM = measureSequence(node.no);
      const leftM = leftIsYes ? yesM : noM;
      const rightM = leftIsYes ? noM : yesM;
      const leftBranchName = leftIsYes ? "yes" : "no";
      const rightBranchName = leftIsYes ? "no" : "yes";

      const dxLeft = -Math.max(dw / 2 + 44, leftM.rightExtent + CFG.BRANCH_GAP / 2);
      const dxRight = +Math.max(dw / 2 + 44, rightM.leftExtent + CFG.BRANCH_GAP / 2);

      const leftExtent = Math.max(dw / 2 + 20, -dxLeft + leftM.leftExtent);
      const rightExtent = Math.max(dw / 2 + 20, dxRight + rightM.rightExtent);

      const branchDrop = 26;
      const maxBranchH = Math.max(leftM.height, rightM.height);
      const mergePad = 20;
      const totalH = dh / 2 + branchDrop + maxBranchH + mergePad;

      return {
        node,
        mode,
        isSingle: false,
        dw,
        dh,
        leftIsYes,
        leftM,
        rightM,
        leftBranchName,
        rightBranchName,
        dxLeft,
        dxRight,
        branchDrop,
        maxBranchH,
        mergePad,
        height: totalH,
        leftExtent,
        rightExtent
      };
    }

    if (node.type === "while") {
      const loopShape = node.loopShape || "hexagon";
      const loopKind = node.loopKind || "while";
      const loopSide = node.loopSide || "right";
      const bodyM = measureSequence(node.body);

      const baseW = loopKind === "for" ? 216 : loopShape === "hexagon" ? CFG.HEX_W : CFG.DIAMOND_W;
      const sw = Math.max(baseW, Math.min(250, estimateTextWidth(node.text) + 36));
      const sh = loopKind === "for" ? 72 : loopShape === "hexagon" ? CFG.HEX_H : CFG.DIAMOND_H;

      const sideSpanL = Math.max(sw / 2 + 44, bodyM.leftExtent + CFG.LOOP_SIDE_PAD);
      const sideSpanR = Math.max(sw / 2 + 44, bodyM.rightExtent + CFG.LOOP_SIDE_PAD);

      if (loopKind === "until") {
        // Post-test loop (LARP Modèles Row 2 #6 & Row 3 #1)
        const topEntryPad = 20;
        const bottomExitPad = 14;
        const loopAbsDx = loopSide === "left" ? -sideSpanL : +sideSpanR;
        return {
          node,
          loopShape,
          loopKind,
          loopSide,
          sw,
          sh,
          bodyM,
          topEntryPad,
          bottomExitPad,
          loopAbsDx,
          height: topEntryPad + bodyM.height + sh + bottomExitPad,
          leftExtent: loopSide === "left" ? -loopAbsDx + 20 : Math.max(sw / 2 + 20, bodyM.leftExtent),
          rightExtent: loopSide === "right" ? loopAbsDx + 20 : Math.max(sw / 2 + 20, bodyM.rightExtent)
        };
      }

      // Pre-test While or Divided-Hexagon For (LARP Modèles Row 2 #4, #5 & Row 3 #2)
      const topEntryPad = loopKind === "for" ? 26 : 12;
      const bottomExitPad = 36;
      const loopAbsDx = loopSide === "right" ? +sideSpanR : -sideSpanL;
      const exitAbsDx = loopSide === "right" ? -sideSpanL : +sideSpanR;

      return {
        node,
        loopShape,
        loopKind,
        loopSide,
        sw,
        sh,
        bodyM,
        topEntryPad,
        bottomExitPad,
        loopAbsDx,
        exitAbsDx,
        height: topEntryPad + sh + bodyM.height + bottomExitPad,
        leftExtent: Math.max(-loopAbsDx, -exitAbsDx) + 20,
        rightExtent: Math.max(loopAbsDx, exitAbsDx) + 20
      };
    }

    const w = getNodeWidth(node);
    const h = CFG.NODE_H;
    return {
      node,
      w,
      h,
      height: h,
      leftExtent: w / 2 + 16,
      rightExtent: w / 2 + 16
    };
  }

  function render(svgEl, program, state) {
    const scene = svgEl.querySelector("#svg-scene");
    scene.innerHTML = "";

    const t = window.LarpI18n.t;
    const bodyM = measureSequence(program.body);

    const totalWidth = bodyM.leftExtent + bodyM.rightExtent + CFG.PAD_X * 2;
    const spineX = CFG.PAD_X + bodyM.leftExtent;
    const startY = CFG.PAD_Y;
    const bodyStartY = startY + CFG.TERM_H;
    const endY = bodyStartY + bodyM.height;
    const totalHeight = endY + CFG.TERM_H + CFG.PAD_Y;

    svgEl.setAttribute("viewBox", `0 0 ${totalWidth} ${totalHeight}`);
    svgEl.setAttribute("width", totalWidth);
    svgEl.setAttribute("height", totalHeight);

    drawTerminal(scene, spineX, startY, CFG.TERM_W, CFG.TERM_H, t("kwStart"), "start", state.activeNodeId === "__start__");
    drawSequence(scene, bodyM, "root", "body", spineX, bodyStartY, state);
    drawTerminal(scene, spineX, endY, CFG.TERM_W, CFG.TERM_H, t("kwEnd"), "end", state.activeNodeId === "__end__");

    return { width: totalWidth, height: totalHeight };
  }

  function drawTerminal(parent, cx, y, w, h, label, kind, isActive) {
    const g = el("g", {
      class: `fc-node fc-terminal fc-${kind}${isActive ? " is-active" : ""}`,
      "data-node-id": `__${kind}__`
    }, parent);

    el("rect", {
      x: cx - w / 2,
      y,
      width: w,
      height: h,
      rx: h / 2,
      ry: h / 2,
      class: "fc-shape",
      filter: isActive ? "url(#active-glow)" : "url(#node-shadow)"
    }, g);

    const txt = el("text", {
      x: cx,
      y: y + h / 2 + 1,
      class: "fc-label fc-label-bold",
      "text-anchor": "middle",
      "dominant-baseline": "central"
    }, g);
    txt.textContent = label;
  }

  function drawSequence(parent, seqM, parentId, branch, spineX, startY, state) {
    const list = seqM.items;
    let curY = startY;

    drawConnectorWithSlot(parent, spineX, curY, curY + CFG.V_GAP, parentId, branch, 0, state);
    curY += CFG.V_GAP;

    for (let i = 0; i < list.length; i++) {
      const m = list[i];
      drawNode(parent, m, spineX, curY, state);
      curY += m.height;
      drawConnectorWithSlot(parent, spineX, curY, curY + CFG.V_GAP, parentId, branch, i + 1, state);
      curY += CFG.V_GAP;
    }
  }

  function drawConnectorWithSlot(parent, x, y1, y2, parentId, branch, index, state) {
    el("line", {
      x1: x,
      y1,
      x2: x,
      y2: y2 - 2,
      class: "fc-edge",
      "marker-end": "url(#arrow-head)"
    }, parent);

    if (state.isRunning || state.isLocked) return;

    const midY = (y1 + y2) / 2;
    const slotG = el("g", {
      class: "fc-slot",
      "data-parent-id": parentId,
      "data-branch": branch,
      "data-index": index
    }, parent);

    el("circle", {
      cx: x,
      cy: midY,
      r: 10,
      class: "fc-slot-bg"
    }, slotG);

    const plus = el("text", {
      x,
      y: midY + 0.5,
      class: "fc-slot-plus",
      "text-anchor": "middle",
      "dominant-baseline": "central"
    }, slotG);
    plus.textContent = "+";
  }

  function renderCodeLabel(parent, cx, y, rawText, maxChars) {
    const trimmed = (rawText || "").trim();
    const isEmpty = trimmed.length === 0;
    const display = isEmpty ? window.LarpI18n.t("placeholderEmptyNode") : truncateLabel(trimmed, maxChars);

    const attrs = {
      x: cx,
      y,
      class: `fc-label ${isEmpty ? "fc-placeholder" : "fc-code-text"}`,
      "text-anchor": "middle",
      "dominant-baseline": "central"
    };
    if (!isEmpty) {
      attrs.direction = "ltr";
    }
    const txt = el("text", attrs, parent);
    txt.textContent = display;
  }

  function drawNode(parent, m, cx, y, state) {
    const node = m.node;
    const isSelected = state.selectedNodeId === node.id;
    const isActive = state.activeNodeId === node.id;
    const t = window.LarpI18n.t;

    if (node.type === "input" || node.type === "output") {
      const w = m.w;
      const h = m.h;
      const skew = 15;
      const x0 = cx - w / 2;
      const x1 = cx + w / 2;
      const pts = `${x0 + skew},${y} ${x1},${y} ${x1 - skew},${y + h} ${x0},${y + h}`;

      const g = el("g", {
        class: `fc-node fc-io fc-${node.type}${isSelected ? " is-selected" : ""}${isActive ? " is-active" : ""}`,
        "data-node-id": node.id
      }, parent);

      el("title", {}, g).textContent = `${node.type === "input" ? t("kwRead") : t("kwWrite")} ${node.text}`;
      el("polygon", {
        points: pts,
        class: "fc-shape",
        filter: isActive ? "url(#active-glow)" : "url(#node-shadow)"
      }, g);

      const kw = node.type === "input" ? t("kwRead") : t("kwWrite");
      const badge = el("text", {
        x: cx,
        y: y + 16,
        class: "fc-kw-tag",
        "text-anchor": "middle",
        "dominant-baseline": "central"
      }, g);
      badge.textContent = kw;

      renderCodeLabel(g, cx, y + 35, node.text, 26);
      if (node.breakpoint) drawBreakpointBadge(g, x0 + skew + 2, y + 4);
      return;
    }

    if (node.type === "assign") {
      const w = m.w;
      const h = m.h;
      const g = el("g", {
        class: `fc-node fc-assign${isSelected ? " is-selected" : ""}${isActive ? " is-active" : ""}`,
        "data-node-id": node.id
      }, parent);

      el("title", {}, g).textContent = node.text || t("placeholderEmptyNode");
      el("rect", {
        x: cx - w / 2,
        y,
        width: w,
        height: h,
        rx: 7,
        ry: 7,
        class: "fc-shape",
        filter: isActive ? "url(#active-glow)" : "url(#node-shadow)"
      }, g);

      renderCodeLabel(g, cx, y + h / 2 + 1, node.text, 28);
      if (node.breakpoint) drawBreakpointBadge(g, cx - w / 2 + 6, y + 6);
      return;
    }

    if (node.type === "if") {
      const { dw, dh } = m;
      const cy = y + dh / 2;

      if (m.isSingle) {
        // LARP Row 1 #6 (V left, F down) and Row 2 #1 (V right, F down)
        const branchX = cx + m.dxBranch;
        const branchTopY = cy + m.branchDrop;
        const mergeY = branchTopY + m.yesM.height + m.mergePad;

        // V branch from side vertex
        const sideStartX = m.branchOnRight ? cx + dw / 2 : cx - dw / 2;
        drawBranchEdge(parent, sideStartX, cy, branchX, branchTopY, "yes", t("kwYes"));
        drawSequence(parent, m.yesM, node.id, "yes", branchX, branchTopY, state);

        // F goes straight down from bottom vertex to mergeY
        el("line", {
          x1: cx,
          y1: y + dh,
          x2: cx,
          y2: mergeY,
          class: "fc-edge-no"
        }, parent);
        const fLbl = el("text", {
          x: m.branchOnRight ? cx - 14 : cx + 14,
          y: y + dh + 15,
          class: "fc-branch-label lbl-no",
          "text-anchor": m.branchOnRight ? "end" : "start"
        }, parent);
        fLbl.textContent = t("kwNo");

        // Merge V branch back to spine cx at mergeY
        el("path", {
          d: `M ${branchX} ${branchTopY + m.yesM.height} L ${branchX} ${mergeY} L ${cx} ${mergeY}`,
          class: "fc-edge",
          fill: "none"
        }, parent);
        el("circle", { cx, cy: mergeY, r: 3.5, class: "fc-junction" }, parent);

        drawDiamondNode(parent, node, cx, y, dw, dh, isSelected, isActive, "fc-if");
        return;
      }

      // Dual-branch If (LARP Row 2 #2 & #3)
      const { leftIsYes, leftM, rightM, leftBranchName, rightBranchName, dxLeft, dxRight, branchDrop, maxBranchH, mergePad } = m;
      const leftX = cx + dxLeft;
      const rightX = cx + dxRight;
      const branchTopY = cy + branchDrop;
      const mergeY = branchTopY + maxBranchH + mergePad;

      drawBranchEdge(parent, cx - dw / 2, cy, leftX, branchTopY, leftIsYes ? "yes" : "no", leftIsYes ? t("kwYes") : t("kwNo"));
      drawBranchEdge(parent, cx + dw / 2, cy, rightX, branchTopY, leftIsYes ? "no" : "yes", leftIsYes ? t("kwNo") : t("kwYes"));

      drawSequence(parent, leftM, node.id, leftBranchName, leftX, branchTopY, state);
      drawSequence(parent, rightM, node.id, rightBranchName, rightX, branchTopY, state);

      el("path", {
        d: `M ${leftX} ${branchTopY + leftM.height} L ${leftX} ${mergeY} L ${cx} ${mergeY}`,
        class: "fc-edge",
        fill: "none"
      }, parent);
      el("path", {
        d: `M ${rightX} ${branchTopY + rightM.height} L ${rightX} ${mergeY} L ${cx} ${mergeY}`,
        class: "fc-edge",
        fill: "none"
      }, parent);
      el("circle", { cx, cy: mergeY, r: 3.5, class: "fc-junction" }, parent);

      drawDiamondNode(parent, node, cx, y, dw, dh, isSelected, isActive, "fc-if");
      return;
    }

    if (node.type === "while") {
      const { loopShape, loopKind, loopSide, sw, sh, bodyM } = m;

      if (loopKind === "until") {
        // Post-test loop (LARP Modèles Row 2 #6 & Row 3 #1): Body first, Hexagon/Diamond at bottom
        const entryY = y + 8;
        const bodyStartY = y + m.topEntryPad;
        const bodyEndY = bodyStartY + bodyM.height;
        const shapeTopY = bodyEndY;
        const shapeCy = shapeTopY + sh / 2;
        const shapeBottomY = shapeTopY + sh;
        const exitY = y + m.height;

        // Top entry spine into body
        el("line", { x1: cx, y1: y, x2: cx, y2: bodyStartY, class: "fc-edge" }, parent);
        el("circle", { cx, cy: entryY, r: 3.5, class: "fc-junction-loop" }, parent);

        drawSequence(parent, bodyM, node.id, "body", cx, bodyStartY, state);

        // F loops back from side vertex of bottom shape up to entryY
        const sideSign = loopSide === "left" ? -1 : 1;
        const sideVertexX = cx + sideSign * (sw / 2);
        const loopAbsX = cx + m.loopAbsDx;

        el("path", {
          d: `M ${sideVertexX} ${shapeCy} L ${loopAbsX} ${shapeCy} L ${loopAbsX} ${entryY} L ${cx + sideSign * 5} ${entryY}`,
          class: "fc-edge-loop",
          fill: "none",
          "marker-end": "url(#arrow-head-loop)"
        }, parent);

        const fLbl = el("text", {
          x: sideVertexX + sideSign * 10,
          y: shapeCy - 9,
          class: "fc-branch-label lbl-no",
          "text-anchor": sideSign < 0 ? "end" : "start"
        }, parent);
        fLbl.textContent = t("kwNo");

        // V exits downward from bottom of shape
        el("line", { x1: cx, y1: shapeBottomY, x2: cx, y2: exitY, class: "fc-edge-yes" }, parent);
        const vLbl = el("text", {
          x: cx + 12,
          y: shapeBottomY + 10,
          class: "fc-branch-label lbl-yes",
          "text-anchor": "start"
        }, parent);
        vLbl.textContent = t("kwYes");

        drawLoopConditionShape(parent, node, cx, shapeTopY, sw, sh, loopShape, loopKind, isSelected, isActive);
        return;
      }

      // Pre-test While / Divided-Hexagon For (LARP Modèles Row 2 #4, #5 & Row 3 #2)
      const shapeTopY = y + m.topEntryPad;
      const shapeCy = shapeTopY + sh / 2;
      const shapeBottomY = shapeTopY + sh;
      const bodyStartY = shapeBottomY;
      const bodyEndY = bodyStartY + bodyM.height;
      const loopTurnY = bodyEndY + 14;
      const exitMergeY = y + m.height;

      const loopAbsX = cx + m.loopAbsDx;
      const exitAbsX = cx + m.exitAbsDx;
      const loopSign = m.loopAbsDx >= 0 ? 1 : -1;
      const exitSign = -loopSign;

      if (loopKind === "for") {
        // Authentic LARP Image 1 & Row 3 #2: initial arrow enters top-left cell, loop-back enters top-right cell
        const topBarY = y + 10;
        const leftEntryX = cx - 32;
        const rightEntryX = cx + 32;

        el("path", {
          d: `M ${cx} ${y} L ${cx} ${topBarY} L ${leftEntryX} ${topBarY} L ${leftEntryX} ${shapeTopY - 2}`,
          class: "fc-edge",
          fill: "none",
          "marker-end": "url(#arrow-head)"
        }, parent);

        const vLbl = el("text", {
          x: cx + 10,
          y: shapeBottomY + 14,
          class: "fc-branch-label lbl-yes",
          "text-anchor": "start"
        }, parent);
        vLbl.textContent = t("kwYes");

        drawSequence(parent, bodyM, node.id, "body", cx, bodyStartY, state);

        el("path", {
          d: `M ${cx} ${bodyEndY} L ${cx} ${loopTurnY} L ${loopAbsX} ${loopTurnY} L ${loopAbsX} ${topBarY} L ${rightEntryX} ${topBarY} L ${rightEntryX} ${shapeTopY - 2}`,
          class: "fc-edge-loop",
          fill: "none",
          "marker-end": "url(#arrow-head-loop)"
        }, parent);
      } else {
        // Incoming vertical line into top of shape
        el("line", { x1: cx, y1: y, x2: cx, y2: shapeTopY - 2, class: "fc-edge", "marker-end": "url(#arrow-head)" }, parent);

        // V label exiting bottom into loop body
        const vLbl = el("text", {
          x: cx + 12,
          y: shapeBottomY + 14,
          class: "fc-branch-label lbl-yes",
          "text-anchor": "start"
        }, parent);
        vLbl.textContent = t("kwYes");

        drawSequence(parent, bodyM, node.id, "body", cx, bodyStartY, state);

        // Loop-back arrow from bodyEndY -> loopTurnY -> loopAbsX -> shapeCy -> side vertex of Hexagon/Diamond
        const loopReturnVertexX = cx + loopSign * (sw / 2 + 2);
        el("path", {
          d: `M ${cx} ${bodyEndY} L ${cx} ${loopTurnY} L ${loopAbsX} ${loopTurnY} L ${loopAbsX} ${shapeCy} L ${loopReturnVertexX} ${shapeCy}`,
          class: "fc-edge-loop",
          fill: "none",
          "marker-end": "url(#arrow-head-loop)"
        }, parent);
      }

      // F exit arrow from opposite vertex -> exitAbsX -> exitMergeY -> spine cx
      const exitStartVertexX = cx + exitSign * (sw / 2);
      el("path", {
        d: `M ${exitStartVertexX} ${shapeCy} L ${exitAbsX} ${shapeCy} L ${exitAbsX} ${exitMergeY} L ${cx} ${exitMergeY}`,
        class: "fc-edge-no",
        fill: "none"
      }, parent);
      el("circle", { cx, cy: exitMergeY, r: 3.5, class: "fc-junction" }, parent);

      const fLbl = el("text", {
        x: exitStartVertexX + exitSign * 10,
        y: shapeCy - 9,
        class: "fc-branch-label lbl-no",
        "text-anchor": exitSign < 0 ? "end" : "start"
      }, parent);
      fLbl.textContent = t("kwNo");

      drawLoopConditionShape(parent, node, cx, shapeTopY, sw, sh, loopShape, loopKind, isSelected, isActive);
    }
  }

  function drawBranchEdge(parent, x1, y1, x2, y2, kind, labelText) {
    const isYes = kind === "yes";
    el("path", {
      d: `M ${x1} ${y1} L ${x2} ${y1} L ${x2} ${y2 - 2}`,
      class: isYes ? "fc-edge-yes" : "fc-edge-no",
      fill: "none",
      "marker-end": isYes ? "url(#arrow-head-yes)" : "url(#arrow-head-no)"
    }, parent);

    const lblX = x1 < x2 ? x1 + 12 : x1 - 12;
    const anchor = x1 < x2 ? "start" : "end";
    const txt = el("text", {
      x: lblX,
      y: y1 - 8,
      class: `fc-branch-label ${isYes ? "lbl-yes" : "lbl-no"}`,
      "text-anchor": anchor
    }, parent);
    txt.textContent = labelText;
  }

  function drawDiamondNode(parent, node, cx, y, dw, dh, isSelected, isActive, extraClass) {
    const cy = y + dh / 2;
    const pts = `${cx},${y} ${cx + dw / 2},${cy} ${cx},${y + dh} ${cx - dw / 2},${cy}`;

    const g = el("g", {
      class: `fc-node fc-diamond ${extraClass}${isSelected ? " is-selected" : ""}${isActive ? " is-active" : ""}`,
      "data-node-id": node.id
    }, parent);

    el("title", {}, g).textContent = node.text || window.LarpI18n.t("placeholderEmptyNode");
    el("polygon", {
      points: pts,
      class: "fc-shape",
      filter: isActive ? "url(#active-glow)" : "url(#node-shadow)"
    }, g);

    renderCodeLabel(g, cx, cy + 1, node.text, 20);
    if (node.breakpoint) drawBreakpointBadge(g, cx - dw / 2 + 10, cy - dh / 4);
  }

  function drawBreakpointBadge(parent, bx, by) {
    el("circle", {
      cx: bx,
      cy: by,
      r: 6.5,
      class: "fc-bp-dot"
    }, parent);
  }

  function drawLoopConditionShape(parent, node, cx, y, sw, sh, loopShape, loopKind, isSelected, isActive) {
    if (loopShape === "diamond") {
      drawDiamondNode(parent, node, cx, y, sw, sh, isSelected, isActive, "fc-while");
      return;
    }

    // Authentic LARP Hexagon (Modèles Row 2 #4,#5,#6 & Row 3 #1,#2)
    const cy = y + sh / 2;
    const hw = sw / 2;
    const s = CFG.HEX_SLANT;
    const pts = `${cx - hw + s},${y} ${cx + hw - s},${y} ${cx + hw},${cy} ${cx + hw - s},${y + sh} ${cx - hw + s},${y + sh} ${cx - hw},${cy}`;

    const g = el("g", {
      class: `fc-node fc-hexagon fc-while${isSelected ? " is-selected" : ""}${isActive ? " is-active" : ""}`,
      "data-node-id": node.id
    }, parent);

    el("title", {}, g).textContent = node.text || window.LarpI18n.t("placeholderEmptyNode");
    el("polygon", {
      points: pts,
      class: "fc-shape",
      filter: isActive ? "url(#active-glow)" : "url(#node-shadow)"
    }, g);

    if (loopKind === "for") {
      // Authentic 3-cell LARP Divided Hexagon (Image 1: top-left init, top-right increment, bottom end/cond)
      el("line", {
        x1: cx - hw + 2,
        y1: cy,
        x2: cx + hw - 2,
        y2: cy,
        class: "fc-hex-divider"
      }, g);
      el("line", {
        x1: cx,
        y1: y,
        x2: cx,
        y2: cy,
        class: "fc-hex-divider"
      }, g);

      const fVar = (node.forVar || "").trim();
      const fInit = (node.forInit || "").trim();
      const fEnd = (node.forEnd || "").trim();
      const fStep = (node.forStep || "1").trim();

      const leftText = fVar && fInit ? `${fVar} ← ${fInit}` : window.LarpI18n.t("kwFor");
      const rightText = fStep ? (fStep.startsWith("-") || fStep.startsWith("+") ? fStep : `+${fStep}`) : "+1";
      const bottomText = fVar && fEnd ? `${fVar} .. ${fEnd}` : node.text;

      const leftLbl = el("text", {
        x: cx - hw * 0.44,
        y: y + sh * 0.27,
        class: fVar && fInit ? "fc-label fc-code-text" : "fc-hex-tag",
        "text-anchor": "middle",
        "dominant-baseline": "central"
      }, g);
      leftLbl.textContent = truncateLabel(leftText, 12);

      const rightLbl = el("text", {
        x: cx + hw * 0.44,
        y: y + sh * 0.27,
        class: "fc-label fc-code-text",
        "text-anchor": "middle",
        "dominant-baseline": "central"
      }, g);
      rightLbl.textContent = truncateLabel(rightText, 10);

      renderCodeLabel(g, cx, y + sh * 0.74, bottomText, 24);
    } else {
      renderCodeLabel(g, cx, cy + 1, node.text, 22);
    }
    if (node.breakpoint) drawBreakpointBadge(g, cx - hw + s, y + 6);
  }

  return { render };
})();
