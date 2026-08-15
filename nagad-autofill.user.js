// ==UserScript==
// @name         Nagad Payment Auto-Fill (Account + PIN)
// @namespace    https://github.com/mdmahfuz2009/rdp_1
// @version      2.0
// @description  Nagad account number o PIN auto fill kore Proceed press kore
// @author       mahfuz
// @match        *://*/check-out/*
// @match        *://*/*payment*
// @run-at       document-idle
// @grant        none
// ==/UserScript==

(function () {
    'use strict';

    // ==== EKHANE TOMAR TOTHYO BOSAO ====
    const NAGAD_NUMBER = '01XXXXXXXXX'; // 11 digit account number
    const NAGAD_PIN    = 'XXXX';        // 4 digit PIN
    // ===================================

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

    function detectTarget() {
        if (document.querySelector('#pin-form')) {
            return {
                boxes: document.querySelectorAll('#pin-form .box-inputs input.form-control'),
                digits: NAGAD_PIN.replace(/\D/g, ''),
                valid: /^[0-9]{4}/,
                btn: '#pin-form button[type="submit"]'
            };
        }
        if (document.querySelector('#account-form')) {
            return {
                boxes: document.querySelectorAll('#account-form .box-inputs input.form-control'),
                digits: NAGAD_NUMBER.replace(/\D/g, ''),
                valid: /^01[3-9][0-9]{8}/,
                btn: '#account-form button[type="submit"]'
            };
        }
        return null;
    }

    function run() {
        if (done) return true;
        const t = detectTarget();
        if (!t || !t.boxes || t.boxes.length === 0) return false;
        if (t.digits.length < t.boxes.length) return false;

        done = true;
        fillSequential(t.boxes, t.digits, 0, () => {
            const merged = mergedValue(t.boxes);
            if (t.valid.test(merged)) {
                setTimeout(() => {
                    const btn = document.querySelector(t.btn);
                    if (btn) btn.click();
                }, 300);
            } else {
                console.warn('[Nagad AutoFill] value thik moto boseni, Proceed kora holo na:', merged);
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
