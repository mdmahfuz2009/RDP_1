// ==UserScript==
// @name         Nagad Account Number Auto-Fill
// @namespace    https://github.com/mdmahfuz2009/rdp_1
// @version      1.0
// @description  Nagad payment page e Nagad account number (11 digit) auto fill kore dey
// @author       mahfuz
// @match        *://*/check-out/*
// @match        *://*/*payment*
// @run-at       document-idle
// @grant        none
// ==/UserScript==

(function () {
    'use strict';

    // ==== EKHANE TOMAR NAGAD NUMBER BOSAO (11 digit) ====
    const NAGAD_NUMBER = '01XXXXXXXXX';
    // ====================================================

    function fillBoxes() {
        const boxes = document.querySelectorAll('.box-inputs input.form-control');
        if (!boxes || boxes.length === 0) return false;

        const digits = NAGAD_NUMBER.replace(/\D/g, '');
        if (digits.length < boxes.length) return false;

        boxes.forEach((box, i) => {
            const val = digits.charAt(i) || '';
            // native value setter use kori jate framework/react thakle o kaj kore
            const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
            setter.call(box, val);
            // event trigger kori jate page er JS bujhte pare
            box.dispatchEvent(new Event('input', { bubbles: true }));
            box.dispatchEvent(new Event('change', { bubbles: true }));
            box.dispatchEvent(new Event('keyup', { bubbles: true }));
        });

        return true;
    }

    // page load hoile fill korar chesta koro
    let tries = 0;
    const timer = setInterval(() => {
        tries++;
        if (fillBoxes() || tries > 20) {
            clearInterval(timer);
        }
    }, 300);

    // ekbar sathe sathe o try koro
    if (document.readyState === 'complete' || document.readyState === 'interactive') {
        fillBoxes();
    } else {
        document.addEventListener('DOMContentLoaded', fillBoxes);
    }
})();
