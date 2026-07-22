/* ==========================================================================
   Calculator — Application Logic
   Vanilla JS, no dependencies. Implements a simple two-operand calculator
   engine (current value, pending operator, previous value) plus keyboard
   input and button press animations.
   ========================================================================== */

(function () {
  'use strict';

  // ------------------------------------------------------------------------
  // DOM references
  // ------------------------------------------------------------------------
  const displayScreen = document.getElementById('displayScreen');
  const displayHistory = document.getElementById('displayHistory');
  const btnClear = document.getElementById('btnClear');
  const btnDelete = document.getElementById('btnDelete');
  const btnEquals = document.getElementById('btnEquals');
  const numberButtons = document.querySelectorAll('.btn-number');
  const operatorButtons = document.querySelectorAll('.btn-operator');
  const percentButton = document.getElementById('btnPercent');
  const allButtons = document.querySelectorAll('.btn');

  // ------------------------------------------------------------------------
  // Calculator state
  // ------------------------------------------------------------------------
  // currentValue    -> string shown on the main screen (what the user is typing)
  // previousValue   -> the operand captured before an operator was pressed
  // pendingOperator -> '+', '-', '*', '/' or null
  // shouldResetInput -> true when the next digit press should start a fresh
  //                     number instead of appending to the current one
  const state = {
    currentValue: '0',
    previousValue: null,
    pendingOperator: null,
    shouldResetInput: false,
  };

  const MAX_DIGITS = 14; // guards against overflowing the display

  // ------------------------------------------------------------------------
  // Display rendering
  // ------------------------------------------------------------------------
  function updateDisplay() {
    displayScreen.textContent = formatForDisplay(state.currentValue);

    if (state.pendingOperator && state.previousValue !== null) {
      displayHistory.textContent =
        formatForDisplay(state.previousValue) + ' ' + operatorSymbol(state.pendingOperator);
    } else {
      displayHistory.textContent = '';
    }
  }

  // Adds thousands separators for readability without altering the underlying value
  function formatForDisplay(rawValue) {
    if (rawValue === 'Error') return rawValue;

    const isNegative = rawValue.startsWith('-');
    const unsigned = isNegative ? rawValue.slice(1) : rawValue;
    const [integerPart, decimalPart] = unsigned.split('.');

    const withSeparators = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    const result = decimalPart !== undefined ? withSeparators + '.' + decimalPart : withSeparators;

    return (isNegative ? '-' : '') + result;
  }

  function operatorSymbol(op) {
    switch (op) {
      case '+': return '+';
      case '-': return '\u2212'; // minus sign
      case '*': return '\u00d7'; // multiplication sign
      case '/': return '\u00f7'; // division sign
      default: return op;
    }
  }

  // ------------------------------------------------------------------------
  // Input handlers
  // ------------------------------------------------------------------------
  function inputDigit(digit) {
    if (state.shouldResetInput) {
      state.currentValue = digit === '.' ? '0.' : digit;
      state.shouldResetInput = false;
      updateDisplay();
      return;
    }

    // Avoid runaway strings and duplicate leading zeros
    if (state.currentValue.replace(/[-.]/g, '').length >= MAX_DIGITS) return;

    if (digit === '.') {
      if (!state.currentValue.includes('.')) {
        state.currentValue += '.';
      }
    } else if (state.currentValue === '0') {
      state.currentValue = digit;
    } else {
      state.currentValue += digit;
    }

    updateDisplay();
  }

  function inputOperator(op) {
    if (op === '%') {
      applyPercent();
      return;
    }

    // If an operator is already pending and the user hasn't typed a new
    // number yet, just swap the operator instead of chaining calculations.
    if (state.pendingOperator && state.shouldResetInput) {
      state.pendingOperator = op;
      highlightActiveOperator(op);
      updateDisplay();
      return;
    }

    if (state.previousValue !== null && !state.shouldResetInput) {
      // Chain: resolve the pending calculation first, then continue.
      calculateResult({ keepOperator: op });
    } else {
      state.previousValue = state.currentValue;
    }

    state.pendingOperator = op;
    state.shouldResetInput = true;
    highlightActiveOperator(op);
    updateDisplay();
  }

  function highlightActiveOperator(activeOp) {
    operatorButtons.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.op === activeOp);
    });
  }

  function clearActiveOperatorHighlight() {
    operatorButtons.forEach((btn) => btn.classList.remove('is-active'));
  }

  function applyPercent() {
    const value = parseFloat(state.currentValue);
    if (Number.isNaN(value)) return;
    state.currentValue = trimTrailingZeros((value / 100).toString());
    updateDisplay();
  }

  function calculateResult(options) {
    const keepOperator = options && options.keepOperator;

    if (state.pendingOperator === null || state.previousValue === null) return;

    const prev = parseFloat(state.previousValue);
    const current = parseFloat(state.currentValue);
    let result;

    switch (state.pendingOperator) {
      case '+':
        result = prev + current;
        break;
      case '-':
        result = prev - current;
        break;
      case '*':
        result = prev * current;
        break;
      case '/':
        result = current === 0 ? NaN : prev / current;
        break;
      default:
        return;
    }

    if (Number.isNaN(result) || !Number.isFinite(result)) {
      state.currentValue = 'Error';
      state.previousValue = null;
      state.pendingOperator = null;
      state.shouldResetInput = true;
      clearActiveOperatorHighlight();
      updateDisplay();
      return;
    }

    // Round to avoid floating point artifacts (e.g. 0.1 + 0.2)
    const rounded = Math.round((result + Number.EPSILON) * 1e10) / 1e10;
    state.currentValue = trimTrailingZeros(rounded.toString());

    if (keepOperator) {
      state.previousValue = state.currentValue;
      state.pendingOperator = keepOperator;
      state.shouldResetInput = true;
      highlightActiveOperator(keepOperator);
    } else {
      state.previousValue = null;
      state.pendingOperator = null;
      state.shouldResetInput = true;
      clearActiveOperatorHighlight();
    }

    updateDisplay();
  }

  function trimTrailingZeros(numStr) {
    if (!numStr.includes('.')) return numStr;
    return numStr.replace(/\.?0+$/, '') || '0';
  }

  function clearAll() {
    state.currentValue = '0';
    state.previousValue = null;
    state.pendingOperator = null;
    state.shouldResetInput = false;
    clearActiveOperatorHighlight();
    updateDisplay();
  }

  function deleteLastChar() {
    if (state.shouldResetInput || state.currentValue === 'Error') {
      clearAll();
      return;
    }

    state.currentValue = state.currentValue.length > 1
      ? state.currentValue.slice(0, -1)
      : '0';

    updateDisplay();
  }

  // ------------------------------------------------------------------------
  // Button press animation (visual feedback beyond :active, so keyboard
  // input can trigger the same feedback as a mouse/touch press)
  // ------------------------------------------------------------------------
  function flashButton(button) {
    if (!button) return;
    button.classList.add('is-pressed');
    setTimeout(() => button.classList.remove('is-pressed'), 120);
  }

  // ------------------------------------------------------------------------
  // Mouse / touch event wiring
  // ------------------------------------------------------------------------
  numberButtons.forEach((button) => {
    button.addEventListener('click', () => inputDigit(button.dataset.num));
  });

  operatorButtons.forEach((button) => {
    button.addEventListener('click', () => inputOperator(button.dataset.op));
  });

  percentButton.addEventListener('click', applyPercent);
  btnClear.addEventListener('click', clearAll);
  btnDelete.addEventListener('click', deleteLastChar);
  btnEquals.addEventListener('click', () => calculateResult());

  // ------------------------------------------------------------------------
  // Keyboard support
  // ------------------------------------------------------------------------
  const keyToButton = new Map();
  allButtons.forEach((button) => {
    if (button.dataset.num !== undefined) keyToButton.set(button.dataset.num, button);
    if (button.dataset.op !== undefined) keyToButton.set(button.dataset.op, button);
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key;

    if (/^[0-9]$/.test(key)) {
      inputDigit(key);
      flashButton(keyToButton.get(key));
      return;
    }

    if (key === '.') {
      inputDigit('.');
      flashButton(keyToButton.get('.'));
      return;
    }

    if (['+', '-', '*', '/'].includes(key)) {
      inputOperator(key);
      flashButton(keyToButton.get(key));
      return;
    }

    if (key === '%') {
      applyPercent();
      flashButton(percentButton);
      return;
    }

    if (key === 'Enter' || key === '=') {
      event.preventDefault();
      calculateResult();
      flashButton(btnEquals);
      return;
    }

    if (key === 'Backspace') {
      deleteLastChar();
      flashButton(btnDelete);
      return;
    }

    if (key === 'Escape' || key.toLowerCase() === 'delete') {
      clearAll();
      flashButton(btnClear);
      return;
    }
  });

  // ------------------------------------------------------------------------
  // Initial render
  // ------------------------------------------------------------------------
  updateDisplay();
})();
