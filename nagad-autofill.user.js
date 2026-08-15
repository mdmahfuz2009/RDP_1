// ==UserScript==
// @name         Nagad Account Number Auto-Fill
// @namespace    https://github.com/mdmahfuz2009/rdp_1
// @version      1.2
// @description  Nagad payment page e account number auto fill kore Proceed press kore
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

    let done = false;

    const nativeSetter = Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype, 'value'
    ).set;

    function setBox(box, val) {
        box.focus();
        nativeSetter.call(box, val);
        box.dispatchEvent(new Event('input', { bubbles: true }));
        box.dispatchEvent(new Event('change', { bubbles: true }));
    }

    function getBoxes() {
        return document.querySelectorAll('.box-inputs input.form-control');
    }

    function fillSequential(boxes, digits, i, cb) {
        if (i >= boxes.length) { cb(); return; }
        setBox(boxes[i], digits.charAt(i));
        setTimeout(() => fillSequential(boxes, digits, i + 1, cb), 60);
    }

    function mergedValue(boxes) {
        let s = '';
        boxes.forEach(b => s += (b.value || ''));
        return s;
    }

    function clickProceed() {
        const btn = document.querySelector('#account-form button[type="submit"]');
        if (btn) { btn.click(); return true; }
        return false;
    }

    function run() {
        if (done) return true;
        const boxes = getBoxes();
        if (!boxes || boxes.length === 0) return false;

        const digits = NAGAD_NUMBER.replace(/\D/g, '');
        if (digits.length < boxes.length) return false;

        done = true;
        fillSequential(boxes, digits, 0, () => {
            const merged = mergedValue(boxes);
            if (/^01[3-9][0-9]{8}/.test(merged)) {
                setTimeout(clickProceed, 300);
            } else {
                console.warn('[Nagad AutoFill] number thik moto boseni, Proceed press kora holo na:', merged);
                done = false;
            }
        });
        return true;
    }

    let tries = 0;
    const timer = setInterval(() => {
        tries++;
        if (run() || tries > 30) clearInterval(timer);
    }, 300);

    if (document.readyState === 'complete' || document.readyState === 'interactive') {
        run();
    } else {
        document.addEventListener('DOMContentLoaded', run);
    }
})();
