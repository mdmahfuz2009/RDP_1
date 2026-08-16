// ==UserScript==
// @name         Nagad + Rocket Auto-Fill
// @namespace    https://github.com/mdmahfuz2009/rdp_1
// @version      3.0
// @description  Nijer nagad/rocket account o PIN auto fill kore submit kore (nijer browser e)
// @author       mahfuz
// @match        *://*/check-out/*
// @match        *://*/*payment*
// @match        *://ecom1.dutchbanglabank.com/*
// @run-at       document-idle
// @grant        none
// ==/UserScript==

(function () {
    'use strict';

    // ==== TOMAR NIJER TOTHYO BOSAO ====
    const NAGAD_NUMBER   = '01XXXXXXXXX';   // 11 digit
    const NAGAD_PIN      = 'XXXX';          // 4 digit
    const ROCKET_ACCOUNT = 'XXXXXXXXXXXX';  // rocket mobile account (11-12 digit)
    const ROCKET_PIN     = 'XXXX';          // 4 digit
    // ==================================

    let done = false;

    const nativeSetter = Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype, 'value'
    ).set;

    function setVal(el, val) {
        el.focus();
        nativeSetter.call(el, val);
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
        el.dispatchEvent(new Event('keyup', { bubbles: true }));
    }

    // ---------- NAGAD (box-inputs) ----------
    function fillBoxSequential(boxes, digits, i, cb) {
        if (i >= boxes.length) { cb(); return; }
        setVal(boxes[i], digits.charAt(i));
        setTimeout(() => fillBoxSequential(boxes, digits, i + 1, cb), 60);
    }
    function mergedValue(boxes) {
        let s = ''; boxes.forEach(b => s += (b.value || '')); return s;
    }

    function handleNagad() {
        let cfg = null;
        if (document.querySelector('#pin-form')) {
            cfg = {
                boxes: document.querySelectorAll('#pin-form .box-inputs input.form-control'),
                digits: NAGAD_PIN.replace(/\D/g, ''),
                valid: /^[0-9]{4}/,
                btn: '#pin-form button[type="submit"]'
            };
        } else if (document.querySelector('#account-form')) {
            cfg = {
                boxes: document.querySelectorAll('#account-form .box-inputs input.form-control'),
                digits: NAGAD_NUMBER.replace(/\D/g, ''),
                valid: /^01[3-9][0-9]{8}/,
                btn: '#account-form button[type="submit"]'
            };
        }
        if (!cfg || !cfg.boxes || cfg.boxes.length === 0) return false;
        if (cfg.digits.length < cfg.boxes.length) return false;

        done = true;
        fillBoxSequential(cfg.boxes, cfg.digits, 0, () => {
            const merged = mergedValue(cfg.boxes);
            if (cfg.valid.test(merged)) {
                setTimeout(() => { const b = document.querySelector(cfg.btn); if (b) b.click(); }, 300);
            } else {
                console.warn('[AutoFill] Nagad value thik boseni:', merged);
                done = false;
            }
        });
        return true;
    }

    // ---------- ROCKET (DBBL single inputs) ----------
    function handleRocket() {
        const acc = document.querySelector('#cardnr');
        const pin = document.querySelector('#cvc2');
        const btn = document.querySelector('#pay');
        if (!acc || !pin) return false;

        const accDigits = ROCKET_ACCOUNT.replace(/\D/g, '');
        const pinDigits = ROCKET_PIN.replace(/\D/g, '');
        if (accDigits.length < 11 || pinDigits.length < 4) return false;

        done = true;
        setVal(acc, accDigits);
        setTimeout(() => {
            setVal(pin, pinDigits);
            if (/^\d{11,12}$/.test(acc.value) && /^\d{4}$/.test(pin.value)) {
                setTimeout(() => { if (btn) btn.click(); }, 300);
            } else {
                console.warn('[AutoFill] Rocket value thik boseni:', acc.value, pin.value);
                done = false;
            }
        }, 200);
        return true;
    }

    function run() {
        if (done) return true;
        if (document.querySelector('#cardnr') && document.querySelector('#cvc2')) {
            return handleRocket();
        }
        if (document.querySelector('#account-form') || document.querySelector('#pin-form')) {
            return handleNagad();
        }
        return false;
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
