// tools/eel/src/preProcessor.ts
function getLoc(mapper, destCol) {
  let previousAnchor = { destCol: 1, srcCol: 1, srcLine: 1 };
  mapper.forEach((anchor) => {
    if (anchor.destCol > destCol) {
      return;
    }
    previousAnchor = anchor;
  });
  const remainingColumns = destCol - previousAnchor.destCol;
  return {
    column: previousAnchor.srcCol + remainingColumns,
    line: previousAnchor.srcLine
  };
}
function preProcess(src) {
  const mapper = [];
  let srcLine = 1;
  let dest = "";
  let lineStart = 0;
  let inlineComment = false;
  let blockComment = false;
  let emitAnchor = false;
  for (let i = 0;i < src.length; i++) {
    const char = src[i];
    if (emitAnchor) {
      const destCol = dest.length + 1;
      const srcCol = i - lineStart + 1;
      mapper.push({ destCol, srcCol, srcLine });
      emitAnchor = false;
    }
    if (char === `
`) {
      inlineComment = false;
      srcLine++;
      lineStart = i + 1;
      emitAnchor = true;
    } else if (char === "\r" && src[i + 1] === `
`) {
      i++;
      inlineComment = false;
      srcLine++;
      lineStart = i + 1;
      emitAnchor = true;
    } else if (blockComment && char === "*" && src[i + 1] === "/") {
      blockComment = false;
      i++;
      emitAnchor = true;
    } else if (char === "\\" && src[i + 1] === "\\" || char === "/" && src[i + 1] === "/") {
      inlineComment = true;
      i++;
    } else if (char === "/" && src[i + 1] === "*") {
      blockComment = true;
      i++;
    } else if (!inlineComment && !blockComment) {
      dest += char;
    }
  }
  return [dest, mapper];
}

// tools/eel/build/parser.js
var parser = function() {
  var o = function(k, v, o, l) {
    for (o = o || {}, l = k.length;l--; o[k[l]] = v)
      ;
    return o;
  }, $V0 = [1, 18], $V1 = [1, 7], $V2 = [1, 19], $V3 = [1, 20], $V4 = [1, 14], $V5 = [1, 15], $V6 = [1, 16], $V7 = [1, 33], $V8 = [1, 31], $V9 = [1, 23], $Va = [1, 22], $Vb = [1, 24], $Vc = [1, 25], $Vd = [1, 26], $Ve = [1, 27], $Vf = [1, 28], $Vg = [1, 29], $Vh = [1, 30], $Vi = [5, 8, 15, 18, 20, 28, 29, 32, 33, 34, 35, 36, 37, 38], $Vj = [5, 15, 18], $Vk = [5, 12, 15, 17, 18, 24, 25, 28, 29, 30], $Vl = [1, 57], $Vm = [5, 8, 12, 15, 17, 18, 24, 25, 28, 29, 30], $Vn = [15, 18], $Vo = [5, 8, 15, 18, 28, 29, 38], $Vp = [5, 8, 15, 18, 28, 29, 32, 33, 38], $Vq = [5, 8, 15, 18, 28, 29, 32, 33, 34, 37, 38], $Vr = [5, 8, 15, 18, 28, 29, 32, 33, 34, 35, 36, 37, 38], $Vs = [5, 8, 15, 18], $Vt = [5, 8, 15, 18, 20, 22, 28, 29, 32, 33, 34, 35, 36, 37, 38];
  var parser = {
    trace: function trace() {},
    yy: {},
    symbols_: { error: 2, SCRIPT: 3, expression: 4, EOF: 5, expressionsOptionalTrailingSemi: 6, separator: 7, ";": 8, expressions: 9, EXPRESSION_BLOCK: 10, IDENTIFIER: 11, IDENTIFIER_TOKEN: 12, argument: 13, arguments: 14, ",": 15, FUNCTION_CALL: 16, "(": 17, ")": 18, LOGICAL_EXPRESSION: 19, LOGICAL_OPERATOR_TOKEN: 20, ASSIGNMENT: 21, ASSIGNMENT_OPERATOR_TOKEN: 22, number: 23, DIGITS_TOKEN: 24, ".": 25, NUMBER_LITERAL: 26, UNARY_EXPRESSION: 27, "-": 28, "+": 29, "!": 30, BINARY_EXPRESSION: 31, "*": 32, "/": 33, "%": 34, "&": 35, "|": 36, "^": 37, COMPARISON_TOKEN: 38, $accept: 0, $end: 1 },
    terminals_: { 2: "error", 5: "EOF", 8: ";", 12: "IDENTIFIER_TOKEN", 15: ",", 17: "(", 18: ")", 20: "LOGICAL_OPERATOR_TOKEN", 22: "ASSIGNMENT_OPERATOR_TOKEN", 24: "DIGITS_TOKEN", 25: ".", 28: "-", 29: "+", 30: "!", 32: "*", 33: "/", 34: "%", 35: "&", 36: "|", 37: "^", 38: "COMPARISON_TOKEN" },
    productions_: [0, [3, 2], [3, 2], [3, 1], [7, 1], [7, 2], [9, 2], [9, 3], [6, 1], [6, 2], [10, 1], [11, 1], [13, 1], [13, 1], [14, 1], [14, 3], [16, 3], [16, 4], [19, 3], [21, 3], [21, 3], [23, 1], [23, 2], [23, 3], [23, 2], [23, 1], [26, 1], [27, 2], [27, 2], [27, 2], [31, 3], [31, 3], [31, 3], [31, 3], [31, 3], [31, 3], [31, 3], [31, 3], [31, 3], [4, 1], [4, 1], [4, 3], [4, 1], [4, 1], [4, 1], [4, 1], [4, 1], [4, 3]],
    performAction: function anonymous(yytext, yyleng, yylineno, yy, yystate, $$, _$) {
      var $0 = $$.length - 1;
      switch (yystate) {
        case 1:
          return { type: "SCRIPT", body: [$$[$0 - 1]], loc: this._$ };
          break;
        case 2:
          return { type: "SCRIPT", body: $$[$0 - 1], loc: this._$ };
          break;
        case 3:
          return { type: "SCRIPT", body: [], loc: this._$ };
          break;
        case 6:
          this.$ = [$$[$0 - 1]];
          break;
        case 7:
          this.$ = $$[$0 - 2].concat([$$[$0 - 1]]);
          break;
        case 8:
          this.$ = $$[$0];
          break;
        case 9:
          this.$ = $$[$0 - 1].concat([$$[$0]]);
          break;
        case 10:
          this.$ = { type: "EXPRESSION_BLOCK", body: $$[$0], loc: this._$ };
          break;
        case 11:
          this.$ = { type: "IDENTIFIER", value: $$[$0].toLowerCase(), loc: this._$ };
          break;
        case 14:
          this.$ = [$$[$0]];
          break;
        case 15:
          this.$ = $$[$0 - 2].concat([$$[$0]]);
          break;
        case 16:
          this.$ = { type: "CALL_EXPRESSION", callee: $$[$0 - 2], arguments: [], loc: this._$ };
          break;
        case 17:
          this.$ = { type: "CALL_EXPRESSION", callee: $$[$0 - 3], arguments: $$[$0 - 1], loc: this._$ };
          break;
        case 18:
          this.$ = { type: "LOGICAL_EXPRESSION", left: $$[$0 - 2], right: $$[$0], operator: $$[$0 - 1], loc: this._$ };
          break;
        case 19:
        case 20:
          this.$ = { type: "ASSIGNMENT_EXPRESSION", left: $$[$0 - 2], operator: $$[$0 - 1], right: $$[$0], loc: this._$ };
          break;
        case 21:
          this.$ = Number($$[$0]);
          break;
        case 22:
          this.$ = Number($$[$0 - 1]);
          break;
        case 23:
          this.$ = Number($$[$0 - 2] + $$[$0 - 1] + $$[$0]);
          break;
        case 24:
          this.$ = Number("0" + $$[$0 - 1] + $$[$0]);
          break;
        case 25:
          this.$ = 0;
          break;
        case 26:
          this.$ = { type: "NUMBER_LITERAL", value: $$[$0], loc: this._$ };
          break;
        case 27:
        case 28:
        case 29:
          this.$ = { type: "UNARY_EXPRESSION", value: $$[$0], operator: $$[$0 - 1], loc: this._$ };
          break;
        case 30:
        case 31:
        case 32:
        case 33:
        case 34:
        case 35:
        case 36:
        case 37:
        case 38:
          this.$ = { type: "BINARY_EXPRESSION", left: $$[$0 - 2], right: $$[$0], operator: $$[$0 - 1], loc: this._$ };
          break;
        case 41:
        case 47:
          this.$ = $$[$0 - 1];
          break;
      }
    },
    table: [{ 3: 1, 4: 2, 5: [1, 4], 6: 3, 9: 13, 11: 11, 12: $V0, 16: 10, 17: $V1, 19: 12, 21: 9, 23: 17, 24: $V2, 25: $V3, 26: 8, 27: 6, 28: $V4, 29: $V5, 30: $V6, 31: 5 }, { 1: [3] }, { 5: [1, 21], 7: 32, 8: $V7, 20: $V8, 28: $V9, 29: $Va, 32: $Vb, 33: $Vc, 34: $Vd, 35: $Ve, 36: $Vf, 37: $Vg, 38: $Vh }, { 5: [1, 34] }, { 1: [2, 3] }, o($Vi, [2, 39]), o($Vi, [2, 40]), { 4: 35, 6: 37, 9: 13, 10: 36, 11: 11, 12: $V0, 16: 10, 17: $V1, 19: 12, 21: 9, 23: 17, 24: $V2, 25: $V3, 26: 8, 27: 6, 28: $V4, 29: $V5, 30: $V6, 31: 5 }, o($Vi, [2, 42]), o($Vi, [2, 43]), o($Vi, [2, 44], { 22: [1, 38] }), o($Vi, [2, 45], { 17: [1, 40], 22: [1, 39] }), o($Vi, [2, 46]), o($Vj, [2, 8], { 31: 5, 27: 6, 26: 8, 21: 9, 16: 10, 11: 11, 19: 12, 23: 17, 4: 41, 12: $V0, 17: $V1, 24: $V2, 25: $V3, 28: $V4, 29: $V5, 30: $V6 }), { 4: 42, 11: 11, 12: $V0, 16: 10, 17: $V1, 19: 12, 21: 9, 23: 17, 24: $V2, 25: $V3, 26: 8, 27: 6, 28: $V4, 29: $V5, 30: $V6, 31: 5 }, { 4: 43, 11: 11, 12: $V0, 16: 10, 17: $V1, 19: 12, 21: 9, 23: 17, 24: $V2, 25: $V3, 26: 8, 27: 6, 28: $V4, 29: $V5, 30: $V6, 31: 5 }, { 4: 44, 11: 11, 12: $V0, 16: 10, 17: $V1, 19: 12, 21: 9, 23: 17, 24: $V2, 25: $V3, 26: 8, 27: 6, 28: $V4, 29: $V5, 30: $V6, 31: 5 }, o($Vi, [2, 26]), o([5, 8, 15, 17, 18, 20, 22, 28, 29, 32, 33, 34, 35, 36, 37, 38], [2, 11]), o($Vi, [2, 21], { 25: [1, 45] }), o($Vi, [2, 25], { 24: [1, 46] }), { 1: [2, 1] }, { 4: 47, 11: 11, 12: $V0, 16: 10, 17: $V1, 19: 12, 21: 9, 23: 17, 24: $V2, 25: $V3, 26: 8, 27: 6, 28: $V4, 29: $V5, 30: $V6, 31: 5 }, { 4: 48, 11: 11, 12: $V0, 16: 10, 17: $V1, 19: 12, 21: 9, 23: 17, 24: $V2, 25: $V3, 26: 8, 27: 6, 28: $V4, 29: $V5, 30: $V6, 31: 5 }, { 4: 49, 11: 11, 12: $V0, 16: 10, 17: $V1, 19: 12, 21: 9, 23: 17, 24: $V2, 25: $V3, 26: 8, 27: 6, 28: $V4, 29: $V5, 30: $V6, 31: 5 }, { 4: 50, 11: 11, 12: $V0, 16: 10, 17: $V1, 19: 12, 21: 9, 23: 17, 24: $V2, 25: $V3, 26: 8, 27: 6, 28: $V4, 29: $V5, 30: $V6, 31: 5 }, { 4: 51, 11: 11, 12: $V0, 16: 10, 17: $V1, 19: 12, 21: 9, 23: 17, 24: $V2, 25: $V3, 26: 8, 27: 6, 28: $V4, 29: $V5, 30: $V6, 31: 5 }, { 4: 52, 11: 11, 12: $V0, 16: 10, 17: $V1, 19: 12, 21: 9, 23: 17, 24: $V2, 25: $V3, 26: 8, 27: 6, 28: $V4, 29: $V5, 30: $V6, 31: 5 }, { 4: 53, 11: 11, 12: $V0, 16: 10, 17: $V1, 19: 12, 21: 9, 23: 17, 24: $V2, 25: $V3, 26: 8, 27: 6, 28: $V4, 29: $V5, 30: $V6, 31: 5 }, { 4: 54, 11: 11, 12: $V0, 16: 10, 17: $V1, 19: 12, 21: 9, 23: 17, 24: $V2, 25: $V3, 26: 8, 27: 6, 28: $V4, 29: $V5, 30: $V6, 31: 5 }, { 4: 55, 11: 11, 12: $V0, 16: 10, 17: $V1, 19: 12, 21: 9, 23: 17, 24: $V2, 25: $V3, 26: 8, 27: 6, 28: $V4, 29: $V5, 30: $V6, 31: 5 }, { 4: 56, 11: 11, 12: $V0, 16: 10, 17: $V1, 19: 12, 21: 9, 23: 17, 24: $V2, 25: $V3, 26: 8, 27: 6, 28: $V4, 29: $V5, 30: $V6, 31: 5 }, o($Vk, [2, 6], { 8: $Vl }), o($Vm, [2, 4]), { 1: [2, 2] }, { 7: 32, 8: $V7, 18: [1, 58], 20: $V8, 28: $V9, 29: $Va, 32: $Vb, 33: $Vc, 34: $Vd, 35: $Ve, 36: $Vf, 37: $Vg, 38: $Vh }, { 18: [1, 59] }, o($Vn, [2, 10]), { 4: 60, 11: 11, 12: $V0, 16: 10, 17: $V1, 19: 12, 21: 9, 23: 17, 24: $V2, 25: $V3, 26: 8, 27: 6, 28: $V4, 29: $V5, 30: $V6, 31: 5 }, { 4: 61, 11: 11, 12: $V0, 16: 10, 17: $V1, 19: 12, 21: 9, 23: 17, 24: $V2, 25: $V3, 26: 8, 27: 6, 28: $V4, 29: $V5, 30: $V6, 31: 5 }, { 4: 65, 6: 37, 9: 13, 10: 66, 11: 11, 12: $V0, 13: 64, 14: 63, 16: 10, 17: $V1, 18: [1, 62], 19: 12, 21: 9, 23: 17, 24: $V2, 25: $V3, 26: 8, 27: 6, 28: $V4, 29: $V5, 30: $V6, 31: 5 }, o($Vj, [2, 9], { 7: 67, 8: $V7, 20: $V8, 28: $V9, 29: $Va, 32: $Vb, 33: $Vc, 34: $Vd, 35: $Ve, 36: $Vf, 37: $Vg, 38: $Vh }), o($Vo, [2, 27], { 20: $V8, 32: $Vb, 33: $Vc, 34: $Vd, 35: $Ve, 36: $Vf, 37: $Vg }), o($Vo, [2, 28], { 20: $V8, 32: $Vb, 33: $Vc, 34: $Vd, 35: $Ve, 36: $Vf, 37: $Vg }), o($Vo, [2, 29], { 20: $V8, 32: $Vb, 33: $Vc, 34: $Vd, 35: $Ve, 36: $Vf, 37: $Vg }), o($Vi, [2, 22], { 24: [1, 68] }), o($Vi, [2, 24]), o($Vo, [2, 30], { 20: $V8, 32: $Vb, 33: $Vc, 34: $Vd, 35: $Ve, 36: $Vf, 37: $Vg }), o($Vo, [2, 31], { 20: $V8, 32: $Vb, 33: $Vc, 34: $Vd, 35: $Ve, 36: $Vf, 37: $Vg }), o($Vp, [2, 32], { 20: $V8, 34: $Vd, 35: $Ve, 36: $Vf, 37: $Vg }), o($Vp, [2, 33], { 20: $V8, 34: $Vd, 35: $Ve, 36: $Vf, 37: $Vg }), o($Vq, [2, 34], { 20: $V8, 35: $Ve, 36: $Vf }), o($Vr, [2, 35], { 20: $V8 }), o($Vr, [2, 36], { 20: $V8 }), o($Vq, [2, 37], { 20: $V8, 35: $Ve, 36: $Vf }), o($Vs, [2, 38], { 20: $V8, 28: $V9, 29: $Va, 32: $Vb, 33: $Vc, 34: $Vd, 35: $Ve, 36: $Vf, 37: $Vg, 38: $Vh }), o($Vi, [2, 18]), o($Vm, [2, 5]), o($Vi, [2, 41]), o($Vi, [2, 47]), o($Vs, [2, 20], { 20: $V8, 28: $V9, 29: $Va, 32: $Vb, 33: $Vc, 34: $Vd, 35: $Ve, 36: $Vf, 37: $Vg, 38: $Vh }), o($Vs, [2, 19], { 20: $V8, 28: $V9, 29: $Va, 32: $Vb, 33: $Vc, 34: $Vd, 35: $Ve, 36: $Vf, 37: $Vg, 38: $Vh }), o($Vt, [2, 16]), { 15: [1, 70], 18: [1, 69] }, o($Vn, [2, 14]), o($Vn, [2, 12], { 7: 32, 8: $V7, 20: $V8, 28: $V9, 29: $Va, 32: $Vb, 33: $Vc, 34: $Vd, 35: $Ve, 36: $Vf, 37: $Vg, 38: $Vh }), o($Vn, [2, 13]), o($Vk, [2, 7], { 8: $Vl }), o($Vi, [2, 23]), o($Vt, [2, 17]), { 4: 65, 6: 37, 9: 13, 10: 66, 11: 11, 12: $V0, 13: 71, 16: 10, 17: $V1, 19: 12, 21: 9, 23: 17, 24: $V2, 25: $V3, 26: 8, 27: 6, 28: $V4, 29: $V5, 30: $V6, 31: 5 }, o($Vn, [2, 15])],
    defaultActions: { 4: [2, 3], 21: [2, 1], 34: [2, 2] },
    parseError: function parseError(str, hash) {
      if (hash.recoverable) {
        this.trace(str);
      } else {
        var error = new Error(str);
        error.hash = hash;
        throw error;
      }
    },
    parse: function parse(input) {
      var self = this, stack = [0], tstack = [], vstack = [null], lstack = [], table = this.table, yytext = "", yylineno = 0, yyleng = 0, recovering = 0, TERROR = 2, EOF = 1;
      var args = lstack.slice.call(arguments, 1);
      var lexer = Object.create(this.lexer);
      var sharedState = { yy: {} };
      for (var k in this.yy) {
        if (Object.prototype.hasOwnProperty.call(this.yy, k)) {
          sharedState.yy[k] = this.yy[k];
        }
      }
      lexer.setInput(input, sharedState.yy);
      sharedState.yy.lexer = lexer;
      sharedState.yy.parser = this;
      if (typeof lexer.yylloc == "undefined") {
        lexer.yylloc = {};
      }
      var yyloc = lexer.yylloc;
      lstack.push(yyloc);
      var ranges = lexer.options && lexer.options.ranges;
      if (typeof sharedState.yy.parseError === "function") {
        this.parseError = sharedState.yy.parseError;
      } else {
        this.parseError = Object.getPrototypeOf(this).parseError;
      }
      function popStack(n) {
        stack.length = stack.length - 2 * n;
        vstack.length = vstack.length - n;
        lstack.length = lstack.length - n;
      }
      var lex = function() {
        var token;
        token = lexer.lex() || EOF;
        if (typeof token !== "number") {
          token = self.symbols_[token] || token;
        }
        return token;
      };
      var symbol, preErrorSymbol, state, action, a, r, yyval = {}, p, len, newState, expected;
      while (true) {
        state = stack[stack.length - 1];
        if (this.defaultActions[state]) {
          action = this.defaultActions[state];
        } else {
          if (symbol === null || typeof symbol == "undefined") {
            symbol = lex();
          }
          action = table[state] && table[state][symbol];
        }
        if (typeof action === "undefined" || !action.length || !action[0]) {
          var errStr = "";
          expected = [];
          for (p in table[state]) {
            if (this.terminals_[p] && p > TERROR) {
              expected.push("'" + this.terminals_[p] + "'");
            }
          }
          if (lexer.showPosition) {
            errStr = "Parse error on line " + (yylineno + 1) + `:
` + lexer.showPosition() + `
Expecting ` + expected.join(", ") + ", got '" + (this.terminals_[symbol] || symbol) + "'";
          } else {
            errStr = "Parse error on line " + (yylineno + 1) + ": Unexpected " + (symbol == EOF ? "end of input" : "'" + (this.terminals_[symbol] || symbol) + "'");
          }
          this.parseError(errStr, {
            text: lexer.match,
            token: this.terminals_[symbol] || symbol,
            line: lexer.yylineno,
            loc: yyloc,
            expected
          });
        }
        if (action[0] instanceof Array && action.length > 1) {
          throw new Error("Parse Error: multiple actions possible at state: " + state + ", token: " + symbol);
        }
        switch (action[0]) {
          case 1:
            stack.push(symbol);
            vstack.push(lexer.yytext);
            lstack.push(lexer.yylloc);
            stack.push(action[1]);
            symbol = null;
            if (!preErrorSymbol) {
              yyleng = lexer.yyleng;
              yytext = lexer.yytext;
              yylineno = lexer.yylineno;
              yyloc = lexer.yylloc;
              if (recovering > 0) {
                recovering--;
              }
            } else {
              symbol = preErrorSymbol;
              preErrorSymbol = null;
            }
            break;
          case 2:
            len = this.productions_[action[1]][1];
            yyval.$ = vstack[vstack.length - len];
            yyval._$ = {
              first_line: lstack[lstack.length - (len || 1)].first_line,
              last_line: lstack[lstack.length - 1].last_line,
              first_column: lstack[lstack.length - (len || 1)].first_column,
              last_column: lstack[lstack.length - 1].last_column
            };
            if (ranges) {
              yyval._$.range = [
                lstack[lstack.length - (len || 1)].range[0],
                lstack[lstack.length - 1].range[1]
              ];
            }
            r = this.performAction.apply(yyval, [
              yytext,
              yyleng,
              yylineno,
              sharedState.yy,
              action[1],
              vstack,
              lstack
            ].concat(args));
            if (typeof r !== "undefined") {
              return r;
            }
            if (len) {
              stack = stack.slice(0, -1 * len * 2);
              vstack = vstack.slice(0, -1 * len);
              lstack = lstack.slice(0, -1 * len);
            }
            stack.push(this.productions_[action[1]][0]);
            vstack.push(yyval.$);
            lstack.push(yyval._$);
            newState = table[stack[stack.length - 2]][stack[stack.length - 1]];
            stack.push(newState);
            break;
          case 3:
            return true;
        }
      }
      return true;
    }
  };
  var lexer = function() {
    var lexer = {
      EOF: 1,
      parseError: function parseError(str, hash) {
        if (this.yy.parser) {
          this.yy.parser.parseError(str, hash);
        } else {
          throw new Error(str);
        }
      },
      setInput: function(input, yy) {
        this.yy = yy || this.yy || {};
        this._input = input;
        this._more = this._backtrack = this.done = false;
        this.yylineno = this.yyleng = 0;
        this.yytext = this.matched = this.match = "";
        this.conditionStack = ["INITIAL"];
        this.yylloc = {
          first_line: 1,
          first_column: 0,
          last_line: 1,
          last_column: 0
        };
        if (this.options.ranges) {
          this.yylloc.range = [0, 0];
        }
        this.offset = 0;
        return this;
      },
      input: function() {
        var ch = this._input[0];
        this.yytext += ch;
        this.yyleng++;
        this.offset++;
        this.match += ch;
        this.matched += ch;
        var lines = ch.match(/(?:\r\n?|\n).*/g);
        if (lines) {
          this.yylineno++;
          this.yylloc.last_line++;
        } else {
          this.yylloc.last_column++;
        }
        if (this.options.ranges) {
          this.yylloc.range[1]++;
        }
        this._input = this._input.slice(1);
        return ch;
      },
      unput: function(ch) {
        var len = ch.length;
        var lines = ch.split(/(?:\r\n?|\n)/g);
        this._input = ch + this._input;
        this.yytext = this.yytext.substr(0, this.yytext.length - len);
        this.offset -= len;
        var oldLines = this.match.split(/(?:\r\n?|\n)/g);
        this.match = this.match.substr(0, this.match.length - 1);
        this.matched = this.matched.substr(0, this.matched.length - 1);
        if (lines.length - 1) {
          this.yylineno -= lines.length - 1;
        }
        var r = this.yylloc.range;
        this.yylloc = {
          first_line: this.yylloc.first_line,
          last_line: this.yylineno + 1,
          first_column: this.yylloc.first_column,
          last_column: lines ? (lines.length === oldLines.length ? this.yylloc.first_column : 0) + oldLines[oldLines.length - lines.length].length - lines[0].length : this.yylloc.first_column - len
        };
        if (this.options.ranges) {
          this.yylloc.range = [r[0], r[0] + this.yyleng - len];
        }
        this.yyleng = this.yytext.length;
        return this;
      },
      more: function() {
        this._more = true;
        return this;
      },
      reject: function() {
        if (this.options.backtrack_lexer) {
          this._backtrack = true;
        } else {
          return this.parseError("Lexical error on line " + (this.yylineno + 1) + `. You can only invoke reject() in the lexer when the lexer is of the backtracking persuasion (options.backtrack_lexer = true).
` + this.showPosition(), {
            text: "",
            token: null,
            line: this.yylineno
          });
        }
        return this;
      },
      less: function(n) {
        this.unput(this.match.slice(n));
      },
      pastInput: function() {
        var past = this.matched.substr(0, this.matched.length - this.match.length);
        return (past.length > 20 ? "..." : "") + past.substr(-20).replace(/\n/g, "");
      },
      upcomingInput: function() {
        var next = this.match;
        if (next.length < 20) {
          next += this._input.substr(0, 20 - next.length);
        }
        return (next.substr(0, 20) + (next.length > 20 ? "..." : "")).replace(/\n/g, "");
      },
      showPosition: function() {
        var pre = this.pastInput();
        var c = new Array(pre.length + 1).join("-");
        return pre + this.upcomingInput() + `
` + c + "^";
      },
      test_match: function(match, indexed_rule) {
        var token, lines, backup;
        if (this.options.backtrack_lexer) {
          backup = {
            yylineno: this.yylineno,
            yylloc: {
              first_line: this.yylloc.first_line,
              last_line: this.last_line,
              first_column: this.yylloc.first_column,
              last_column: this.yylloc.last_column
            },
            yytext: this.yytext,
            match: this.match,
            matches: this.matches,
            matched: this.matched,
            yyleng: this.yyleng,
            offset: this.offset,
            _more: this._more,
            _input: this._input,
            yy: this.yy,
            conditionStack: this.conditionStack.slice(0),
            done: this.done
          };
          if (this.options.ranges) {
            backup.yylloc.range = this.yylloc.range.slice(0);
          }
        }
        lines = match[0].match(/(?:\r\n?|\n).*/g);
        if (lines) {
          this.yylineno += lines.length;
        }
        this.yylloc = {
          first_line: this.yylloc.last_line,
          last_line: this.yylineno + 1,
          first_column: this.yylloc.last_column,
          last_column: lines ? lines[lines.length - 1].length - lines[lines.length - 1].match(/\r?\n?/)[0].length : this.yylloc.last_column + match[0].length
        };
        this.yytext += match[0];
        this.match += match[0];
        this.matches = match;
        this.yyleng = this.yytext.length;
        if (this.options.ranges) {
          this.yylloc.range = [this.offset, this.offset += this.yyleng];
        }
        this._more = false;
        this._backtrack = false;
        this._input = this._input.slice(match[0].length);
        this.matched += match[0];
        token = this.performAction.call(this, this.yy, this, indexed_rule, this.conditionStack[this.conditionStack.length - 1]);
        if (this.done && this._input) {
          this.done = false;
        }
        if (token) {
          return token;
        } else if (this._backtrack) {
          for (var k in backup) {
            this[k] = backup[k];
          }
          return false;
        }
        return false;
      },
      next: function() {
        if (this.done) {
          return this.EOF;
        }
        if (!this._input) {
          this.done = true;
        }
        var token, match, tempMatch, index;
        if (!this._more) {
          this.yytext = "";
          this.match = "";
        }
        var rules = this._currentRules();
        for (var i = 0;i < rules.length; i++) {
          tempMatch = this._input.match(this.rules[rules[i]]);
          if (tempMatch && (!match || tempMatch[0].length > match[0].length)) {
            match = tempMatch;
            index = i;
            if (this.options.backtrack_lexer) {
              token = this.test_match(tempMatch, rules[i]);
              if (token !== false) {
                return token;
              } else if (this._backtrack) {
                match = false;
                continue;
              } else {
                return false;
              }
            } else if (!this.options.flex) {
              break;
            }
          }
        }
        if (match) {
          token = this.test_match(match, rules[index]);
          if (token !== false) {
            return token;
          }
          return false;
        }
        if (this._input === "") {
          return this.EOF;
        } else {
          return this.parseError("Lexical error on line " + (this.yylineno + 1) + `. Unrecognized text.
` + this.showPosition(), {
            text: "",
            token: null,
            line: this.yylineno
          });
        }
      },
      lex: function lex() {
        var r = this.next();
        if (r) {
          return r;
        } else {
          return this.lex();
        }
      },
      begin: function begin(condition) {
        this.conditionStack.push(condition);
      },
      popState: function popState() {
        var n = this.conditionStack.length - 1;
        if (n > 0) {
          return this.conditionStack.pop();
        } else {
          return this.conditionStack[0];
        }
      },
      _currentRules: function _currentRules() {
        if (this.conditionStack.length && this.conditionStack[this.conditionStack.length - 1]) {
          return this.conditions[this.conditionStack[this.conditionStack.length - 1]].rules;
        } else {
          return this.conditions["INITIAL"].rules;
        }
      },
      topState: function topState(n) {
        n = this.conditionStack.length - 1 - Math.abs(n || 0);
        if (n >= 0) {
          return this.conditionStack[n];
        } else {
          return "INITIAL";
        }
      },
      pushState: function pushState(condition) {
        this.begin(condition);
      },
      stateStackSize: function stateStackSize() {
        return this.conditionStack.length;
      },
      options: {},
      performAction: function anonymous(yy, yy_, $avoiding_name_collisions, YY_START) {
        var YYSTATE = YY_START;
        switch ($avoiding_name_collisions) {
          case 0:
            break;
          case 1:
            return 24;
            break;
          case 2:
            return 38;
            break;
          case 3:
            return 22;
            break;
          case 4:
            return 20;
            break;
          case 5:
            return 12;
            break;
          case 6:
            return 5;
            break;
          case 7:
            return yy_.yytext[0];
            break;
        }
      },
      rules: [/^(?:\s+)/, /^(?:[0-9]+)/, /^(?:(==|!=|<=|>=|<|>))/, /^(?:[+\-*/%]?=)/, /^(?:(\&\&)|\|\|)/, /^(?:[a-zA-Z_][a-zA-Z0-9._]*)/, /^(?:$)/, /^(?:.)/],
      conditions: { INITIAL: { rules: [0, 1, 2, 3, 4, 5, 6, 7], inclusive: true } }
    };
    return lexer;
  }();
  parser.lexer = lexer;
  function Parser() {
    this.yy = {};
  }
  Parser.prototype = parser;
  parser.Parser = Parser;
  return new Parser;
}();
function parse() {
  return parser.parse.apply(parser, arguments);
}

// tools/eel/src/astUtils.js
var CHILDREN = {
  ASSIGNMENT_EXPRESSION: [
    { type: "NODE", key: "right" }
  ],
  SCRIPT: [{ type: "ARRAY", key: "body" }],
  EXPRESSION_BLOCK: [{ type: "ARRAY", key: "body" }],
  UNARY_EXPRESSION: [{ type: "NODE", key: "value" }],
  NUMBER_LITERAL: [],
  IDENTIFIER: [],
  CALL_EXPRESSION: [
    { type: "ARRAY", key: "arguments" },
    { type: "NODE", key: "callee" }
  ],
  BINARY_EXPRESSION: [
    { type: "NODE", key: "left" },
    { type: "NODE", key: "right" }
  ],
  LOGICAL_EXPRESSION: [
    { type: "NODE", key: "left" },
    { type: "NODE", key: "right" }
  ]
};
function mapAst(ast, cb) {
  const children = CHILDREN[ast.type];
  let newAst = ast;
  if (children == null) {
    throw new Error(`Unknown children definition for ${ast.type}`);
  }
  children.forEach((child) => {
    if (child.type === "NODE") {
      const originalChild = ast[child.key];
      const newChild = mapAst(originalChild, cb);
      if (newChild !== originalChild) {
        newAst = { ...newAst, [child.key]: newChild };
      }
    } else if (child.type === "ARRAY") {
      const originalChildren = ast[child.key];
      const newChildren = originalChildren.map((originalChild) => mapAst(originalChild, cb));
      const childrenHaveChanged = originalChildren.some((child, i) => child !== newChildren[i]);
      if (childrenHaveChanged) {
        newAst = { ...newAst, [child.key]: newChildren };
      }
    }
  });
  return cb(newAst);
}

// tools/eel/src/utils.ts
function arrayJoin(arr, joiner) {
  const newArr = [];
  for (let i = 0;i < arr.length; i++) {
    newArr.push(arr[i]);
    const last = i === arr.length - 1;
    if (!last) {
      newArr.push(joiner);
    }
  }
  return newArr;
}
function flatten(arr) {
  return [].concat.apply([], arr);
}
function times(n, cb) {
  return new Array(n).fill(null).map((_, i) => cb(i));
}
function repeat(n, char) {
  return new Array(n).fill(char).join("");
}

class ScopedIdMap {
  _map;
  constructor() {
    this._map = new Map;
  }
  get(namespace, key) {
    const jointKey = namespace == null ? key : `${namespace}::${key}`;
    if (!this._map.has(jointKey)) {
      this._map.set(jointKey, this._map.size);
    }
    return this._map.get(jointKey);
  }
  size() {
    return this._map.size;
  }
}
function formatList(list) {
  if (list.length === 0) {
    throw new Error("Cannot format an empty list");
  }
  if (list.length === 1) {
    return list[0];
  }
  const quoted = list.map((name) => `"${name}"`);
  const last = quoted.pop();
  return quoted.join(", ") + ` and ${last}`;
}

// tools/eel/src/errorUtils.ts
function printLoc(loc, rawSource, contextLines = 1) {
  const firstIndex = Math.max(loc.first_line - 1 - contextLines, 0);
  const lastIndex = loc.last_line + contextLines;
  const sourceLines = rawSource.split(`
`).slice(firstIndex, lastIndex);
  const annotatedLines = sourceLines.map((line, i) => {
    const lineNumber = i + firstIndex + 1;
    const inRange = lineNumber >= loc.first_line && lineNumber <= loc.last_line;
    const gutter = inRange ? ">" : " ";
    return `${gutter} ${lineNumber} | ${line}`;
  });
  if (loc.first_line === loc.last_line) {
    const padding = repeat(loc.first_column, " ");
    const underline = repeat(loc.last_column - loc.first_column, "^");
    const insertIndex = loc.first_line - firstIndex;
    annotatedLines.splice(insertIndex, 0, `    | ${padding}${underline}`);
  }
  return annotatedLines.join(`
`);
}

class CompilerError extends Error {
  loc;
  sourceContext;
  constructor(message, loc, rawSource) {
    super(message);
    this.sourceContext = printLoc(loc, rawSource);
    this.loc = loc;
  }
}

class UserError extends CompilerError {
}
function createUserError(message, loc, rawSource) {
  return new UserError(message, loc, rawSource);
}
function createCompilerError(message, loc, rawSource) {
  return new CompilerError(message, loc, rawSource);
}

// tools/eel/src/parser.ts
function mapLoc(loc, mapper) {
  const first = getLoc(mapper, loc.first_column);
  const last = getLoc(mapper, loc.last_column);
  return {
    first_column: first.column,
    last_column: last.column,
    first_line: first.line,
    last_line: last.line
  };
}
function parse2(code) {
  const [processedCode, mapper] = preProcess(code);
  try {
    const ast = parse(processedCode);
    return mapAst(ast, (node) => {
      if (node.loc.first_line !== 1 || node.loc.last_line != 1) {
        throw createCompilerError("Unexpected multiline", node.loc, code);
      }
      return {
        ...node,
        loc: mapLoc(node.loc, mapper)
      };
    });
  } catch (e) {
    if (e.hash == null) {
      throw e;
    }
    throw createUserError(`Parse Error: ${e.message.split(`
`)[3]}`, mapLoc(e.hash.loc, mapper), code);
  }
}

// tools/eel/src/ieee754.ts
function write(buffer, value) {
  const base = new ArrayBuffer(8);
  const view = new DataView(base);
  view.setFloat64(0, value);
  const result = new Uint8Array(base).reverse();
  buffer.set(result, 0);
}

// tools/eel/src/encoding.ts
var MAGIC = [0, 97, 115, 109];
var WASM_VERSION = [1, 0, 0, 0];
var EPSILON = 0.00001;
var SECTION = {
  TYPE: 1,
  IMPORT: 2,
  FUNC: 3,
  MEMORY: 5,
  GLOBAL: 6,
  EXPORT: 7,
  CODE: 10
};
var EXPORT_TYPE = {
  FUNC: 0,
  TABLE: 1,
  MEMORY: 2,
  GLOBAL: 3
};
var op = {
  block: (blockType) => [2, blockType],
  loop: (blockType) => [3, blockType],
  if: (retType) => [4, retType],
  else: 5,
  end: 11,
  br: (i) => [12, ...unsignedLEB128(i)],
  br_if: (i) => [13, ...unsignedLEB128(i)],
  call: (i) => [16, ...unsignedLEB128(i)],
  drop: 26,
  select: 27,
  local_get: (i) => [32, ...unsignedLEB128(i)],
  local_set: (i) => [33, ...unsignedLEB128(i)],
  local_tee: (i) => [34, ...unsignedLEB128(i)],
  global_get: (i) => [35, ...unsignedLEB128(i)],
  global_set: (i) => [36, ...unsignedLEB128(i)],
  f64_load: (align, offset) => [
    43,
    ...unsignedLEB128(align),
    ...unsignedLEB128(offset)
  ],
  f64_store: (align, offset) => [
    57,
    ...unsignedLEB128(align),
    ...unsignedLEB128(offset)
  ],
  i32_const: (n) => [65, ...signedLEB128(n)],
  i64_const: (n) => [66, ...signedLEB128(n)],
  f64_const: (n) => [68, ...encodef64(n)],
  i32_eqz: 69,
  i32_ne: 71,
  i32_lt_s: 72,
  i32_lt_u: 73,
  i32_gt_s: 74,
  i32_le_s: 76,
  i32_le_u: 77,
  i32_ge_s: 78,
  i64_ne: 82,
  f64_eq: 97,
  f64_ne: 98,
  f64_lt: 99,
  f64_gt: 100,
  f64_le: 101,
  f64_ge: 102,
  i32_add: 106,
  i32_sub: 107,
  i32_mul: 108,
  i32_rem_s: 111,
  i32_and: 113,
  i32_or: 114,
  i64_rem_s: 129,
  i64_and: 131,
  i64_or: 132,
  f64_abs: 153,
  f64_neg: 154,
  f64_ceil: 155,
  f64_floor: 156,
  f64_sqrt: 159,
  f64_add: 160,
  f64_sub: 161,
  f64_mul: 162,
  f64_div: 163,
  f64_min: 164,
  f64_max: 165,
  i32_trunc_f64_s: 170,
  i32_trunc_f64_u: 171,
  i64_trunc_s_f64: 176,
  f64_convert_i64_s: 185,
  f64_convert_i32_s: 183,
  i64_trunc_f64_s: 176,
  i64_trunc_f64_u: 177
};
var VAL_TYPE = {
  i32: 127,
  i64: 126,
  f32: 125,
  f64: 124
};
var MUTABILITY = {
  const: 0,
  var: 1
};
var BLOCK = {
  void: 64,
  i32: 127,
  i64: 126,
  f32: 125,
  f64: 124
};
var FUNCTION_TYPE = 96;
var GLOBAL_TYPE = 3;
var TYPE_IDX = 0;
var IS_ZEROISH = [
  op.f64_abs,
  ...op.f64_const(EPSILON),
  op.f64_lt
];
var IS_NOT_ZEROISH = [
  op.f64_abs,
  ...op.f64_const(EPSILON),
  op.f64_gt
];
function encodef64(num) {
  const arr = new Uint8Array(8);
  write(arr, num);
  return arr;
}
var encodeString = (str) => [str.length].concat(str.split("").map((s) => s.charCodeAt(0)));
function unsignedLEB128(n) {
  const buffer = [];
  do {
    let byte = n & 127;
    n >>>= 7;
    if (n !== 0) {
      byte |= 128;
    }
    buffer.push(byte);
  } while (n !== 0);
  return buffer;
}
function signedLEB128(value) {
  let bytes = [];
  let byte = 0;
  let size = Math.ceil(Math.log2(Math.abs(value)));
  let negative = value < 0;
  let more = true;
  while (more) {
    byte = value & 127;
    value = value >> 7;
    if (negative) {
      value = value | -(1 << size - 7);
    }
    if (value == 0 && (byte & 64) == 0 || value == -1 && (byte & 64) == 64) {
      more = false;
    } else {
      byte = byte | 128;
    }
    bytes.push(byte);
  }
  return bytes;
}
var encodeFlatVector = (data) => unsignedLEB128(data.length).concat(data);
var encodeNestedVector = (data) => unsignedLEB128(data.length).concat(flatten(data));
function encodeSection(type, subSections) {
  if (subSections.length === 0) {
    return [];
  }
  const vec = encodeFlatVector(encodeNestedVector(subSections));
  vec.unshift(type);
  return vec;
}
var encodeCustomSection = (sectionType, name, body) => {
  const nameBytes = encodeString(name);
  const sectionBody = [...nameBytes, ...body];
  return [sectionType, ...encodeFlatVector(sectionBody)];
};

// tools/eel/src/shims.ts
var EPSILON2 = 0.00001;
var shims = {
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  asin: Math.asin,
  acos: Math.acos,
  atan: Math.atan,
  atan2: Math.atan2,
  rand: (a) => Math.random() * a,
  randint: (a) => Math.floor(Math.random() * a),
  pow: Math.pow,
  log: Math.log,
  log10: Math.log10,
  exp: Math.exp,
  sigmoid: function(x, y) {
    const t = 1 + Math.exp(-x * y);
    return Math.abs(t) > EPSILON2 ? 1 / t : 0;
  },
  fmod: (a, b) => b === 0 ? 0 : a % b,
  invsqrt: (a) => a <= 0 ? 0 : 1 / Math.sqrt(a),
  smoothstep: function(e0, e1, v) {
    if (e0 === e1) {
      return v < e0 ? 0 : 1;
    }
    const t = Math.min(Math.max((v - e0) / (e1 - e0), 0), 1);
    return t * t * (3 - 2 * t);
  }
};
var shims_default = shims;

// tools/eel/src/constants.ts
var WASM_PAGE_SIZE = 65536;
var BYTES_PER_F64 = 8;
var BUFFER_COUNT = 2;
var MAX_LOOP_COUNT = 1048576;
var BUFFER_SIZE = 65536 * 128;
var WASM_MEMORY_SIZE = Math.ceil(BUFFER_SIZE * BYTES_PER_F64 * BUFFER_COUNT / WASM_PAGE_SIZE);

// tools/eel/src/wasmFunctions.ts
var MIN_OUT_OF_RANGE = op.f64_const(Math.pow(2, 31));
var INDETERMINATE = op.f64_const(Math.pow(2, 31));
function localGetAsBoundedPositiveInt(argOffset) {
  return [
    ...op.local_get(argOffset),
    op.f64_abs,
    ...MIN_OUT_OF_RANGE,
    op.f64_lt,
    ...op.if(BLOCK.f64),
    ...op.local_get(argOffset),
    op.else,
    ...INDETERMINATE,
    op.end,
    op.i64_trunc_f64_s
  ];
}
var MIX = {
  args: [VAL_TYPE.f64, VAL_TYPE.f64, VAL_TYPE.f64],
  returns: [VAL_TYPE.f64],
  binary: [
    ...op.local_get(0),
    ...op.local_get(1),
    ...op.local_get(0),
    op.f64_sub,
    ...op.local_get(2),
    op.f64_mul,
    op.f64_add
  ]
};
var localFuncMap = {
  sqr: {
    args: [VAL_TYPE.f64],
    returns: [VAL_TYPE.f64],
    binary: [...op.local_get(0), ...op.local_get(0), op.f64_mul]
  },
  mix: MIX,
  lerp: MIX,
  bor: {
    args: [VAL_TYPE.f64, VAL_TYPE.f64],
    returns: [VAL_TYPE.f64],
    binary: [
      ...op.local_get(0),
      ...IS_NOT_ZEROISH,
      ...op.local_get(1),
      ...IS_NOT_ZEROISH,
      op.i32_or,
      ...op.i32_const(0),
      op.i32_ne,
      op.f64_convert_i32_s
    ]
  },
  band: {
    args: [VAL_TYPE.f64, VAL_TYPE.f64],
    returns: [VAL_TYPE.f64],
    binary: [
      ...op.local_get(0),
      ...IS_NOT_ZEROISH,
      ...op.local_get(1),
      ...IS_NOT_ZEROISH,
      op.i32_and,
      ...op.i32_const(0),
      op.i32_ne,
      op.f64_convert_i32_s
    ]
  },
  sign: {
    args: [VAL_TYPE.f64],
    returns: [VAL_TYPE.f64],
    binary: [
      ...op.f64_const(0),
      ...op.local_get(0),
      op.f64_lt,
      ...op.local_get(0),
      ...op.f64_const(0),
      op.f64_lt,
      op.i32_sub,
      op.f64_convert_i32_s
    ]
  },
  mod: {
    args: [VAL_TYPE.f64, VAL_TYPE.f64],
    returns: [VAL_TYPE.f64],
    localVariables: [VAL_TYPE.i64],
    binary: [
      ...localGetAsBoundedPositiveInt(1),
      ...op.local_tee(2),
      ...op.i64_const(0),
      op.i64_ne,
      ...op.if(BLOCK.f64),
      ...localGetAsBoundedPositiveInt(0),
      ...op.local_get(2),
      op.i64_rem_s,
      op.f64_convert_i64_s,
      op.else,
      ...op.f64_const(0),
      op.end
    ]
  },
  bitwiseOr: {
    args: [VAL_TYPE.f64, VAL_TYPE.f64],
    returns: [VAL_TYPE.f64],
    binary: [
      ...op.local_get(0),
      op.i64_trunc_s_f64,
      ...op.local_get(1),
      op.i64_trunc_s_f64,
      op.i64_or,
      op.f64_convert_i64_s
    ]
  },
  bitwiseAnd: {
    args: [VAL_TYPE.f64, VAL_TYPE.f64],
    returns: [VAL_TYPE.f64],
    binary: [
      ...op.local_get(0),
      op.i64_trunc_s_f64,
      ...op.local_get(1),
      op.i64_trunc_s_f64,
      op.i64_and,
      op.f64_convert_i64_s
    ]
  },
  div: {
    args: [VAL_TYPE.f64, VAL_TYPE.f64],
    returns: [VAL_TYPE.f64],
    localVariables: [VAL_TYPE.i32],
    binary: [
      ...op.local_get(1),
      ...op.f64_const(0),
      op.f64_ne,
      ...op.if(BLOCK.f64),
      ...op.local_get(0),
      ...op.local_get(1),
      op.f64_div,
      op.else,
      ...op.f64_const(0),
      op.end
    ]
  },
  _getBufferIndex: {
    args: [VAL_TYPE.f64],
    returns: [VAL_TYPE.i32],
    localVariables: [
      VAL_TYPE.f64,
      VAL_TYPE.i32
    ],
    binary: [
      ...op.f64_const(EPSILON),
      ...op.local_get(0),
      op.f64_add,
      ...op.local_tee(1),
      op.i32_trunc_f64_s,
      ...op.local_set(2),
      ...op.i32_const(-1),
      ...op.local_get(2),
      ...op.i32_const(8),
      op.i32_mul,
      ...op.local_get(2),
      ...op.i32_const(0),
      op.i32_lt_s,
      ...op.local_get(2),
      ...op.i32_const(BUFFER_SIZE - 1),
      op.i32_gt_s,
      op.i32_or,
      op.select
    ]
  }
};

// tools/eel/src/emitter.ts
function emit(ast, context) {
  switch (ast.type) {
    case "SCRIPT": {
      const body = ast.body.map((statement, i) => {
        return [...emit(statement, context), op.drop];
      });
      return flatten(body);
    }
    case "EXPRESSION_BLOCK": {
      return emitExpressionBlock(ast.body, context);
    }
    case "BINARY_EXPRESSION": {
      const left = emit(ast.left, context);
      const right = emit(ast.right, context);
      const operatorToOps = {
        "+": [op.f64_add],
        "-": [op.f64_sub],
        "*": [op.f64_mul],
        "/": context.resolveFunc("div"),
        "%": context.resolveFunc("mod"),
        "|": context.resolveFunc("bitwiseOr"),
        "&": context.resolveFunc("bitwiseAnd"),
        "^": context.resolveFunc("pow"),
        "==": [op.f64_sub, ...IS_ZEROISH, op.f64_convert_i32_s],
        "!=": [op.f64_sub, ...IS_NOT_ZEROISH, op.f64_convert_i32_s],
        "<": [op.f64_lt, op.f64_convert_i32_s],
        ">": [op.f64_gt, op.f64_convert_i32_s],
        "<=": [op.f64_le, op.f64_convert_i32_s],
        ">=": [op.f64_ge, op.f64_convert_i32_s]
      };
      const code = operatorToOps[ast.operator];
      if (code == null) {
        throw createCompilerError(`Unknown binary expression operator ${ast.operator}`, ast.loc, context.rawSource);
      }
      return [...left, ...right, ...code];
    }
    case "CALL_EXPRESSION": {
      const functionName = ast.callee.value;
      const argList = ast.arguments;
      const assertArity = (arity) => {
        if (argList.length < arity) {
          throw createUserError(`Too few arguments passed to \`${functionName}()\`. Expected ${arity} but only got ${argList.length}.`, ast.loc, context.rawSource);
        }
        if (argList.length > arity) {
          throw createUserError(`Too many arguments passed to \`${functionName}()\`. Expected ${arity} but got ${argList.length}.`, argList[arity].loc, context.rawSource);
        }
      };
      const assertMinArity = (arity) => {
        if (argList.length < arity) {
          throw createUserError(`Too few arguments passed to \`${functionName}()\`. Expected at least ${arity} but only got ${argList.length}.`, ast.loc, context.rawSource);
        }
      };
      switch (functionName) {
        case "exec2":
          assertArity(2);
          return emitExpressionBlock(ast.arguments, context);
        case "exec3":
          assertArity(3);
          return emitExpressionBlock(ast.arguments, context);
        case "if":
          assertArity(3);
          const [test, consequent, alternate] = ast.arguments;
          return emitConditional(test, consequent, alternate, context);
        case "while":
          if (argList.length === 1) {
            return emitWhileExpression(ast.arguments[0], context);
          }
          assertArity(2);
          return emitWhile(ast.arguments[0], ast.arguments[1], context);
        case "loop":
          assertArity(2);
          return emitLoop(ast.arguments[0], ast.arguments[1], context);
        case "rand":
        case "randint":
          if (argList.length === 0) {
            return [...op.f64_const(1), ...context.resolveFunc(functionName)];
          }
          assertArity(1);
          return [
            ...emit(argList[0], context),
            ...context.resolveFunc(functionName)
          ];
        case "megabuf":
        case "gmegabuf":
          assertArity(1);
          const index = context.resolveLocal(VAL_TYPE.i32);
          return [
            ...emit(ast.arguments[0], context),
            ...context.resolveFunc("_getBufferIndex") ?? [],
            ...op.local_tee(index),
            ...op.i32_const(-1),
            op.i32_ne,
            ...op.if(BLOCK.f64),
            ...op.local_get(index),
            ...op.f64_load(3, emitAddMemoryOffset(functionName, context)),
            op.else,
            ...op.f64_const(0),
            op.end
          ];
        case "assign":
          assertArity(2);
          const variableIdentifier = ast.arguments[0];
          if (variableIdentifier.type != "IDENTIFIER") {
            throw createUserError("Expected the first argument of `assign()` to be an identifier.", variableIdentifier.loc, context.rawSource);
          }
          const resolvedName = context.resolveVar(variableIdentifier.value);
          return [
            ...emit(ast.arguments[1], context),
            ...op.global_set(resolvedName),
            ...op.global_get(resolvedName)
          ];
      }
      const args = flatten(ast.arguments.map((node) => emit(node, context)));
      switch (functionName) {
        case "abs":
          assertArity(1);
          return [...args, op.f64_abs];
        case "sqrt":
          assertArity(1);
          return [...args, op.f64_abs, op.f64_sqrt];
        case "int":
          assertArity(1);
          return [...args, op.f64_floor];
        case "min":
          assertMinArity(2);
          return [
            ...args,
            ...flatten(Array(argList.length - 1).fill(op.f64_min))
          ];
        case "max":
          assertMinArity(2);
          return [
            ...args,
            ...flatten(Array(argList.length - 1).fill(op.f64_max))
          ];
        case "above":
          assertArity(2);
          return [...args, op.f64_gt, op.f64_convert_i32_s];
        case "below":
          assertArity(2);
          return [...args, op.f64_lt, op.f64_convert_i32_s];
        case "equal":
          assertArity(2);
          return [...args, op.f64_sub, ...IS_ZEROISH, op.f64_convert_i32_s];
        case "bnot":
          assertArity(1);
          return [...args, ...IS_ZEROISH, op.f64_convert_i32_s];
        case "frac":
          assertArity(1);
          {
            const temp = context.resolveLocal(VAL_TYPE.f64);
            return [
              ...args,
              ...op.local_tee(temp),
              ...op.local_get(temp),
              op.f64_floor,
              op.f64_sub
            ];
          }
        case "step":
          assertArity(2);
          return [...args, op.f64_le, op.f64_convert_i32_s];
        case "clamp":
          if (argList.length < 1 || argList.length > 3) {
            throw createUserError(`clamp() takes between 1 and 3 arguments, but got ${argList.length}.`, ast.loc, context.rawSource);
          }
          {
            const value = emit(argList[0], context);
            const lo = argList.length > 1 ? emit(argList[1], context) : [...op.f64_const(0)];
            const hi = argList.length > 2 ? emit(argList[2], context) : [...op.f64_const(1)];
            return [...value, ...lo, op.f64_max, ...hi, op.f64_min];
          }
        case "floor":
          assertArity(1);
          return [...args, op.f64_floor];
        case "ceil":
          assertArity(1);
          return [...args, op.f64_ceil];
      }
      const invocation = context.resolveFunc(functionName);
      if (invocation == null || functionName.startsWith("_")) {
        throw createUserError(`"${functionName}" is not defined.`, ast.callee.loc, context.rawSource);
      }
      if (shims_default[functionName] != null) {
        assertArity(shims_default[functionName].length);
      } else if (localFuncMap[functionName] != null) {
        assertArity(localFuncMap[functionName].args.length);
      } else {
        throw createCompilerError(`Missing arity information for the function \`${functionName}()\``, ast.callee.loc, context.rawSource);
      }
      return [...args, ...invocation];
    }
    case "ASSIGNMENT_EXPRESSION": {
      const { left } = ast;
      const rightCode = emit(ast.right, context);
      const mutationCode = getAssignmentOperatorMutation(ast, context);
      if (left.type === "IDENTIFIER") {
        const resolvedName = context.resolveVar(left.value);
        const get = op.global_get(resolvedName);
        const set = op.global_set(resolvedName);
        if (mutationCode === null) {
          return [...rightCode, ...set, ...get];
        }
        return [...get, ...rightCode, ...mutationCode, ...set, ...get];
      }
      if (left.type !== "CALL_EXPRESSION") {
        throw createCompilerError(`Unexpected left hand side type for assignment: ${left.type}`, ast.loc, context.rawSource);
      }
      const localIndex = context.resolveLocal(VAL_TYPE.i32);
      if (left.arguments.length !== 1) {
        throw createUserError(`Expected 1 argument when assigning to a buffer but got ${left.arguments.length}.`, left.arguments.length === 0 ? left.loc : left.arguments[1].loc, context.rawSource);
      }
      const bufferName = left.callee.value;
      if (bufferName !== "gmegabuf" && bufferName !== "megabuf") {
        throw createUserError("The only function calls which may be assigned to are `gmegabuf()` and `megabuf()`.", left.callee.loc, context.rawSource);
      }
      const addOffset = emitAddMemoryOffset(bufferName, context);
      if (mutationCode === null) {
        const unnormalizedIndex = context.resolveLocal(VAL_TYPE.i32);
        const rightValue = context.resolveLocal(VAL_TYPE.f64);
        return [
          ...rightCode,
          ...op.local_set(rightValue),
          ...emit(left.arguments[0], context),
          ...context.resolveFunc("_getBufferIndex") ?? [],
          ...op.local_tee(unnormalizedIndex),
          ...op.i32_const(0),
          op.i32_lt_s,
          ...op.if(BLOCK.f64),
          ...op.f64_const(0),
          op.else,
          ...op.local_get(unnormalizedIndex),
          ...op.local_tee(localIndex),
          ...op.local_get(rightValue),
          ...op.f64_store(3, addOffset),
          ...op.local_get(rightValue),
          op.end
        ];
      }
      const index = context.resolveLocal(VAL_TYPE.i32);
      const inBounds = context.resolveLocal(VAL_TYPE.i32);
      const rightValue = context.resolveLocal(VAL_TYPE.f64);
      const result = context.resolveLocal(VAL_TYPE.f64);
      return [
        ...rightCode,
        ...op.local_set(rightValue),
        ...emit(left.arguments[0], context),
        ...context.resolveFunc("_getBufferIndex") ?? [],
        ...op.local_tee(index),
        ...op.i32_const(-1),
        op.i32_ne,
        ...op.local_tee(inBounds),
        ...op.if(BLOCK.f64),
        ...op.local_get(index),
        ...op.f64_load(3, addOffset),
        op.else,
        ...op.f64_const(0),
        op.end,
        ...op.local_get(rightValue),
        ...mutationCode,
        ...op.local_tee(result),
        ...op.local_get(inBounds),
        ...op.if(BLOCK.void),
        ...op.local_get(index),
        ...op.local_get(result),
        ...op.f64_store(3, addOffset),
        op.end
      ];
    }
    case "LOGICAL_EXPRESSION": {
      const left = emit(ast.left, context);
      const right = emit(ast.right, context);
      const behaviorMap = {
        "&&": {
          comparison: IS_ZEROISH,
          shortCircuitValue: 0
        },
        "||": {
          comparison: IS_NOT_ZEROISH,
          shortCircuitValue: 1
        }
      };
      const behavior = behaviorMap[ast.operator];
      if (behavior == null) {
        throw createCompilerError(`Unknown logical expression operator ${ast.operator}`, ast.loc, context.rawSource);
      }
      const { comparison, shortCircuitValue } = behavior;
      return [
        ...left,
        ...comparison,
        ...op.if(BLOCK.f64),
        ...op.f64_const(shortCircuitValue),
        op.else,
        ...right,
        ...IS_NOT_ZEROISH,
        op.f64_convert_i32_s,
        op.end
      ];
    }
    case "UNARY_EXPRESSION": {
      const value = emit(ast.value, context);
      const operatorToCode = {
        "-": [op.f64_neg],
        "+": [],
        "!": [...IS_ZEROISH, op.f64_convert_i32_s]
      };
      const code = operatorToCode[ast.operator];
      if (code == null) {
        throw createCompilerError(`Unknown logical unary operator ${ast.operator}`, ast.loc, context.rawSource);
      }
      return [...value, ...code];
    }
    case "IDENTIFIER":
      const variableName = ast.value;
      return op.global_get(context.resolveVar(variableName));
    case "NUMBER_LITERAL":
      return op.f64_const(ast.value);
    default:
      throw createCompilerError(`Unknown AST node type ${ast.type}`, ast.loc, context.rawSource);
  }
}
function emitExpressionBlock(body, context) {
  const statements = body.map((statement, i) => {
    return emit(statement, context);
  });
  return flatten(arrayJoin(statements, [op.drop]));
}
function emitWhileExpression(expression, context) {
  const body = emit(expression, context);
  const iterationCount = context.resolveLocal(VAL_TYPE.i32);
  return [
    ...op.i32_const(0),
    ...op.local_set(iterationCount),
    ...op.loop(BLOCK.void),
    ...op.local_get(iterationCount),
    ...op.i32_const(1),
    op.i32_add,
    ...op.local_tee(iterationCount),
    ...op.i32_const(MAX_LOOP_COUNT),
    op.i32_lt_u,
    ...body,
    ...IS_NOT_ZEROISH,
    op.i32_and,
    ...op.br_if(0),
    op.end,
    ...op.f64_const(0)
  ];
}
function emitWhile(condition, body, context) {
  const conditionCode = emit(condition, context);
  const bodyCode = emit(body, context);
  const iterationCount = context.resolveLocal(VAL_TYPE.i32);
  return [
    ...op.i32_const(0),
    ...op.local_set(iterationCount),
    ...op.block(BLOCK.void),
    ...op.loop(BLOCK.void),
    ...op.local_get(iterationCount),
    ...op.i32_const(1),
    op.i32_add,
    ...op.local_tee(iterationCount),
    ...op.i32_const(MAX_LOOP_COUNT),
    op.i32_lt_u,
    ...conditionCode,
    ...IS_NOT_ZEROISH,
    op.i32_and,
    ...op.if(BLOCK.void),
    ...bodyCode,
    op.drop,
    ...op.br(1),
    op.end,
    op.end,
    op.end,
    ...op.f64_const(0)
  ];
}
function emitLoop(count, expression, context) {
  const body = emit(expression, context);
  const localIndex = context.resolveLocal(VAL_TYPE.i32);
  return [
    ...op.block(BLOCK.void),
    ...emit(count, context),
    op.i32_trunc_f64_s,
    ...op.local_tee(localIndex),
    ...op.i32_const(0),
    op.i32_le_s,
    ...op.br_if(0),
    ...op.loop(BLOCK.void),
    ...body,
    op.drop,
    ...op.local_get(localIndex),
    ...op.i32_const(1),
    op.i32_sub,
    ...op.local_tee(localIndex),
    ...op.i32_const(0),
    op.i32_ne,
    ...op.br_if(0),
    op.end,
    op.end,
    ...op.f64_const(0)
  ];
}
function emitConditional(test, consequent, alternate, context) {
  return [
    ...emit(test, context),
    ...IS_NOT_ZEROISH,
    ...op.if(BLOCK.f64),
    ...emit(consequent, context),
    op.else,
    ...emit(alternate, context),
    op.end
  ];
}
function emitAddMemoryOffset(name, context) {
  switch (name) {
    case "gmegabuf":
      return 0;
    case "megabuf":
      return context.localBuffer() * BUFFER_SIZE * 8;
  }
}
function getAssignmentOperatorMutation(ast, context) {
  const operatorToCode = {
    "+=": [op.f64_add],
    "-=": [op.f64_sub],
    "*=": [op.f64_mul],
    "/=": [op.f64_div],
    "%=": context.resolveFunc("mod"),
    "=": null
  };
  const operatorCode = operatorToCode[ast.operator];
  if (operatorCode === undefined) {
    throw createCompilerError(`Unknown assignment operator "${ast.operator}"`, ast.loc, context.rawSource);
  }
  return operatorCode;
}

// tools/eel/src/compiler.ts
function compileModule({
  pools,
  functions: funcs,
  eelVersion = 2,
  preParsed = false
}) {
  if (Object.keys(pools).includes("shims")) {
    throw new Error('You may not name a pool "shims". "shims" is reserved for injected JavaScript functions.');
  }
  const importedVars = [];
  Object.entries(pools).forEach(([poolName, pool]) => {
    pool.forEach((variableName) => {
      importedVars.push([poolName, variableName]);
    });
  });
  const varResolver = new ScopedIdMap;
  importedVars.forEach(([poolName, variableName]) => {
    varResolver.get(poolName, variableName);
  });
  const functionImports = Object.entries(shims_default).map(([name, func]) => {
    return {
      args: new Array(func.length).fill(null).map((_) => VAL_TYPE.f64),
      returns: [VAL_TYPE.f64],
      name
    };
  });
  const buffers = new Map;
  const localFuncOrder = [];
  const moduleFuncs = [];
  Object.entries(funcs).forEach(([name, { pool, code }]) => {
    if (pools[pool] == null) {
      const poolsList = Object.keys(pools);
      if (poolsList.length === 0) {
        throw new Error(`The function "${name}" was declared as using a variable ` + `pool named "${pool}" but no pools were defined.`);
      }
      throw new Error(`The function "${name}" was declared as using a variable ` + `pool named "${pool}" which is not among the variable ` + `pools defined. The defined variable pools are: ` + `${formatList(poolsList)}.`);
    }
    const ast = preParsed ? code : parse2(code);
    if (typeof ast === "string") {
      throw new Error("Got passed unparsed code without setting the preParsed flag");
    }
    if (ast.type !== "SCRIPT") {
      throw new Error("Invalid AST");
    }
    if (ast.body.length === 0) {
      return;
    }
    const localVariables = [];
    const context = {
      localBuffer: () => {
        if (!buffers.has(pool))
          buffers.set(pool, buffers.size + 1);
        return buffers.get(pool);
      },
      resolveVar: (name) => {
        if (/^reg\d\d$/.test(name)) {
          return varResolver.get(null, name);
        }
        return varResolver.get(pool, name);
      },
      resolveLocal: (type) => {
        localVariables.push(type);
        return localVariables.length - 1;
      },
      resolveFunc: (name) => {
        const shimdex = functionImports.findIndex((func) => func.name === name);
        if (shimdex !== -1) {
          const call = op.call(shimdex);
          if (name === "rand" && eelVersion === 1) {
            return [...call, op.f64_floor];
          }
          return call;
        }
        if (localFuncMap[name] == null) {
          return null;
        }
        let index = localFuncOrder.indexOf(name);
        if (index === -1) {
          localFuncOrder.push(name);
          index = localFuncOrder.length - 1;
        }
        return op.call(index + functionImports.length);
      },
      rawSource: code
    };
    const binary = emit(ast, context);
    moduleFuncs.push({
      binary,
      exportName: name,
      args: [],
      returns: [],
      localVariables
    });
  });
  const localFuncs = localFuncOrder.map((name) => {
    const func = localFuncMap[name];
    if (func == null) {
      throw new Error(`Undefined local function "${name}"`);
    }
    return func;
  });
  const getSignatureKey = (func) => {
    return [...func.args, "|", ...func.returns].join("-");
  };
  const types = [];
  const typeIndexByKey = new Map;
  [...functionImports, ...localFuncs, ...moduleFuncs].forEach((func) => {
    const key = getSignatureKey(func);
    if (typeIndexByKey.has(key)) {
      return;
    }
    types.push([
      FUNCTION_TYPE,
      ...encodeFlatVector(func.args),
      ...encodeFlatVector(func.returns)
    ]);
    typeIndexByKey.set(key, types.length - 1);
  });
  function getTypeIndex(func) {
    const key = getSignatureKey(func);
    const typeIndex = typeIndexByKey.get(key);
    if (typeIndex == null) {
      throw new Error(`Failed to get a type index for key ${key}`);
    }
    return typeIndex;
  }
  const imports = [
    ...importedVars.map(([namespace, name]) => {
      return [
        ...encodeString(namespace),
        ...encodeString(name),
        ...[GLOBAL_TYPE, VAL_TYPE.f64, MUTABILITY.var]
      ];
    }),
    ...functionImports.map((func, i) => {
      const typeIndex = getTypeIndex(func);
      return [
        ...encodeString("shims"),
        ...encodeString(func.name),
        ...[TYPE_IDX, ...unsignedLEB128(typeIndex)]
      ];
    })
  ];
  const functions = [...localFuncs, ...moduleFuncs].map((func) => {
    const typeIndex = getTypeIndex(func);
    return unsignedLEB128(typeIndex);
  });
  const pages = (1 + buffers.size) * WASM_MEMORY_SIZE / 2;
  const memories = [
    [
      1,
      ...unsignedLEB128(pages),
      ...unsignedLEB128(pages)
    ]
  ];
  const globalCount = varResolver.size() - importedVars.length;
  const globals = times(globalCount, () => {
    return [
      VAL_TYPE.f64,
      MUTABILITY.var,
      ...op.f64_const(0),
      op.end
    ];
  });
  const xports = [...moduleFuncs].map((func, i) => {
    const funcIndex = i + functionImports.length + localFuncs.length;
    return [
      ...encodeString(func.exportName),
      EXPORT_TYPE.FUNC,
      ...unsignedLEB128(funcIndex)
    ];
  });
  const codes = [...localFuncs, ...moduleFuncs].map((func) => {
    const localTypes = (func.localVariables ?? []).map((type) => {
      return [...unsignedLEB128(1), type];
    });
    return encodeFlatVector([
      ...encodeNestedVector(localTypes),
      ...func.binary,
      op.end
    ]);
  });
  const nameSectionType = 0;
  const nameSectionName = "name";
  const functionNamesSubsectionType = 1;
  const presentFuncNames = [
    ...functionImports.map((f) => f.name),
    ...localFuncOrder,
    ...moduleFuncs.map((f) => f.exportName)
  ];
  const entries = presentFuncNames.map((name, i) => [
    ...unsignedLEB128(i),
    ...encodeString(name)
  ]);
  const names = [
    functionNamesSubsectionType,
    ...encodeFlatVector(encodeNestedVector(entries))
  ];
  return new Uint8Array([
    ...MAGIC,
    ...WASM_VERSION,
    ...encodeSection(SECTION.TYPE, types),
    ...encodeSection(SECTION.IMPORT, imports),
    ...encodeSection(SECTION.FUNC, functions),
    ...encodeSection(SECTION.MEMORY, memories),
    ...encodeSection(SECTION.GLOBAL, globals),
    ...encodeSection(SECTION.EXPORT, xports),
    ...encodeSection(SECTION.CODE, codes),
    ...encodeCustomSection(nameSectionType, nameSectionName, names)
  ]);
}

// tools/eel/src/loader.ts
async function loadModule({
  pools,
  functions,
  eelVersion = 2
}) {
  let compilerPools = {};
  Object.entries(pools).forEach(([key, globals]) => {
    compilerPools[key] = new Set(Object.keys(globals));
  });
  const buffer = compileModule({
    pools: compilerPools,
    functions,
    eelVersion
  });
  const mod = await WebAssembly.compile(buffer);
  var importObject = {
    ...pools,
    shims: shims_default
  };
  return await WebAssembly.instantiate(mod, importObject);
}
export {
  compileModule,
  loadModule,
  parse2 as parse,
  shims_default as shims
};
