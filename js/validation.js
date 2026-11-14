/**
 * validation.js
 * Client-side form validation for every form on the site.
 *
 * Approach (two layers):
 *   1. HTML5 constraint attributes in the markup (required, type, pattern, min, max, minlength, maxlength,
 *      inputmode, autocomplete). These give instant native checks and work even if JavaScript fails.
 *   2. Native JavaScript rules, listed in each field's data-rules attribute, for checks HTML5 cannot do:
 *      a real card number (Luhn), a card expiry that has not passed, NZ phone numbers, postcodes that depend
 *      on the country, non-negative currency, sensible quantities and delivery dates (no Sundays, not in the past).
 *
 * Error handling: messages appear next to the field (aria-describedby, aria-invalid), an error summary with
 * links to each problem is shown and focused, and nothing is submitted until every field passes.
 * Text is trimmed and control characters removed; output is always escaped or set with textContent.
 * Security note: client-side checks improve usability but are not a security boundary; a real shop must repeat
 * all validation on the server.
 */
(function (global) {
  'use strict';

  var AAG = global.AAG;

  /* ---------- helpers ---------------------------------------------------------------- */
  function clean(value) {
    // trim and strip control characters (keeps normal punctuation and macrons)
    return String(value == null ? '' : value).replace(/[\u0000-\u001F\u007F]/g, '').trim();
  }
  function digitsOnly(value) { return String(value).replace(/\D/g, ''); }

  /** Luhn checksum used by all major card networks. */
  function luhn(number) {
    var sum = 0, flip = false;
    for (var i = number.length - 1; i >= 0; i--) {
      var d = parseInt(number.charAt(i), 10);
      if (flip) { d *= 2; if (d > 9) { d -= 9; } }
      sum += d;
      flip = !flip;
    }
    return sum % 10 === 0;
  }

  /** Detect the card network from the leading digits (used for the CVV length and the icon). */
  function cardBrand(number) {
    if (/^3[47]/.test(number)) { return 'amex'; }
    if (/^4/.test(number)) { return 'visa'; }
    if (/^(5[1-5]|2[2-7])/.test(number)) { return 'mastercard'; }
    return 'unknown';
  }

  function toISODate(date) {
    var m = String(date.getMonth() + 1).padStart(2, '0'), d = String(date.getDate()).padStart(2, '0');
    return date.getFullYear() + '-' + m + '-' + d;
  }
  function addDays(date, days) { var d = new Date(date.getTime()); d.setDate(d.getDate() + days); return d; }

  /* ---------- rule library -------------------------------------------------------------
     Each rule returns '' when the value is fine, or a friendly message when it is not.
     Rules other than "required" ignore empty values, so optional fields can be left blank. */
  var rules = {
    required: function (v, field) {
      if (field.type === 'checkbox') { return field.checked ? '' : 'Please tick this box to continue.'; }
      return clean(v) === '' ? 'This field is required.' : '';
    },

    personName: function (v) {
      v = clean(v);
      if (!v) { return ''; }
      if (v.length < 2 || v.length > 50) { return 'Enter 2 to 50 characters.'; }
      // letters (including macrons), spaces, hyphens, apostrophes and full stops only
      return /^[\p{L}][\p{L} '\-.]*$/u.test(v) ? '' : 'Use letters, spaces, hyphens or apostrophes only.';
    },

    email: function (v) {
      v = clean(v);
      if (!v) { return ''; }
      if (v.length > 254 || /\.\./.test(v)) { return 'Enter a valid email address.'; }
      return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Enter an email like name@example.co.nz.';
    },

    nzPhone: function (v) {
      v = clean(v);
      if (!v) { return ''; }
      if (/[^\d\s()+\-]/.test(v)) { return 'Phone numbers can only contain digits, spaces, + ( ) and -.'; }
      var d = v.replace(/[\s()\-]/g, '');
      var ok = /^(\+?64|0)[2-9]\d{7,9}$/.test(d) || /^\+(?!64)\d{8,15}$/.test(d);
      return ok ? '' : 'Enter a New Zealand number like 021 123 4567 or +64 9 123 4567.';
    },

    streetAddress: function (v) {
      v = clean(v);
      if (!v) { return ''; }
      if (v.length < 5 || v.length > 80) { return 'Enter 5 to 80 characters.'; }
      return /\p{L}/u.test(v) && /\d/.test(v) ? '' : 'Include the street number and name, for example 12 Queen Street.';
    },

    city: function (v) {
      v = clean(v);
      if (!v) { return ''; }
      return /^[\p{L}][\p{L} '\-.]{1,39}$/u.test(v) ? '' : 'Enter a town or city name (letters only).';
    },

    /** Postcode format depends on the chosen country (field with data-country-field="#id"). */
    postcode: function (v, field, form) {
      v = clean(v);
      if (!v) { return ''; }
      var countryEl = form.querySelector(field.getAttribute('data-country-field') || '#country');
      var country = countryEl ? countryEl.value : 'NZ';
      if (country === 'NZ' || country === 'AU') {
        return /^\d{4}$/.test(v) ? '' : 'Enter a 4-digit postcode, for example 1010.';
      }
      return /^[A-Za-z0-9][A-Za-z0-9 \-]{1,8}[A-Za-z0-9]$/.test(v) ? '' : 'Enter a valid postal code (3 to 10 letters or digits).';
    },

    cardNumber: function (v, field) {
      var d = digitsOnly(v);
      if (!clean(v)) { return ''; }
      if (/[^\d\s]/.test(v)) { return 'Card numbers contain digits only.'; }
      if (d.length < 13 || d.length > 19) { return 'Card numbers have 13 to 19 digits.'; }
      if (!luhn(d)) { return 'That card number does not look right. Please check it.'; }
      field.setAttribute('data-brand', cardBrand(d));
      return '';
    },

    /** MM/YY that is a real month and has not already passed (a card is valid until the end of its month). */
    cardExpiry: function (v) {
      v = clean(v);
      if (!v) { return ''; }
      var m = /^(\d{2})\s*\/\s*(\d{2})$/.exec(v);
      if (!m) { return 'Use the format MM/YY, for example 08/29.'; }
      var month = parseInt(m[1], 10), year = 2000 + parseInt(m[2], 10);
      if (month < 1 || month > 12) { return 'The month must be between 01 and 12.'; }
      var endOfMonth = new Date(year, month, 0, 23, 59, 59);
      if (endOfMonth < new Date()) { return 'This card has expired.'; }
      if (year > new Date().getFullYear() + 15) { return 'That expiry date is too far in the future.'; }
      return '';
    },

    cvv: function (v, field, form) {
      v = clean(v);
      if (!v) { return ''; }
      var numberEl = form.querySelector('#cardNumber');
      var brand = numberEl ? cardBrand(digitsOnly(numberEl.value)) : 'unknown';
      var len = brand === 'amex' ? 4 : 3;
      if (!/^\d+$/.test(v)) { return 'The security code is digits only.'; }
      return (brand === 'unknown' ? /^\d{3,4}$/.test(v) : v.length === len) ? '' : 'Enter the ' + len + '-digit security code.';
    },

    /** Non-negative money with at most two decimals (price filters, vouchers). */
    currency: function (v, field) {
      v = clean(v);
      if (!v) { return ''; }
      if (!/^\d+(\.\d{1,2})?$/.test(v)) { return 'Enter an amount like 150 or 149.95 (no negatives or symbols).'; }
      var n = parseFloat(v);
      var max = parseFloat(field.getAttribute('max')) || AAG.config.maxPriceFilter;
      return n <= max ? '' : 'Please enter an amount of ' + AAG.formatNZD(max) + ' or less.';
    },

    /** Whole-number quantity between min and max (HTML min/max attributes). */
    quantity: function (v, field) {
      v = clean(v);
      if (v === '') { return ''; }
      if (!/^\d+$/.test(v)) { return 'Enter a whole number, for example 1.'; }
      var n = parseInt(v, 10);
      var min = parseInt(field.getAttribute('min'), 10) || 1;
      var max = parseInt(field.getAttribute('max'), 10) || AAG.config.maxQuantityPerLine;
      if (n < min) { return 'The minimum quantity is ' + min + '.'; }
      if (n > max) { return 'The maximum quantity for this item is ' + max + '.'; }
      return '';
    },

    /** Delivery date: a real date, not before the minimum, within 90 days, and not a Sunday. */
    deliveryDate: function (v, field) {
      v = clean(v);
      if (!v) { return ''; }
      var parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
      if (!parts) { return 'Choose a date from the calendar.'; }
      var date = new Date(parseInt(parts[1], 10), parseInt(parts[2], 10) - 1, parseInt(parts[3], 10));
      if (isNaN(date.getTime()) || toISODate(date) !== v) { return 'That is not a real calendar date.'; }
      var min = field.getAttribute('min');
      if (min && v < min) { return 'Please choose a date on or after ' + min.split('-').reverse().join('/') + '.'; }
      var max = toISODate(addDays(new Date(), 90));
      if (v > max) { return 'We can only schedule deliveries up to 90 days ahead.'; }
      if (date.getDay() === 0) { return 'We do not deliver on Sundays. Please pick another day.'; }
      return '';
    },

    couponCode: function (v) {
      v = clean(v);
      if (!v) { return ''; }
      return /^[A-Za-z0-9-]{3,20}$/.test(v) ? '' : 'Codes use letters, numbers and hyphens (3 to 20 characters).';
    },

    searchTerm: function (v) {
      v = clean(v);
      if (!v) { return ''; }
      if (v.length > 60) { return 'Search terms are limited to 60 characters.'; }
      return /[<>{}]/.test(v) ? 'Please remove the < > { } characters.' : '';
    }
  };

  /* ---------- HTML5 constraint messages ---------------------------------------------------- */
  function nativeMessage(field) {
    var v = field.validity;
    if (v.valid) { return ''; }
    if (v.valueMissing) { return field.type === 'checkbox' ? 'Please tick this box to continue.' : 'This field is required.'; }
    if (v.typeMismatch) { return field.type === 'email' ? 'Enter an email like name@example.co.nz.' : 'Please enter a valid value.'; }
    if (v.tooShort) { return 'Enter at least ' + field.minLength + ' characters.'; }
    if (v.tooLong) { return 'Enter no more than ' + field.maxLength + ' characters.'; }
    if (v.rangeUnderflow) { return 'The value must be at least ' + field.min + '.'; }
    if (v.rangeOverflow) { return 'The value must be no more than ' + field.max + '.'; }
    if (v.stepMismatch) { return 'Please enter a valid value.'; }
    if (v.patternMismatch) { return field.getAttribute('data-pattern-message') || 'Please match the requested format.'; }
    return 'Please check this value.';
  }

  /* ---------- per-field validation --------------------------------------------------------- */
  function fieldLabel(field) {
    var label = field.id && document.querySelector('label[for="' + field.id + '"]');
    return label ? label.textContent.replace('*', '').trim() : (field.getAttribute('aria-label') || field.name || 'This field');
  }

  function ensureFeedbackEl(field) {
    var id = field.id + '-error';
    var el = document.getElementById(id);
    if (!el) {
      el = document.createElement('div');
      el.id = id;
      el.className = 'invalid-feedback';
      el.setAttribute('role', 'alert');
      var host = field.closest('.input-group') || field;
      host.insertAdjacentElement('afterend', el);
    }
    return el;
  }

  function showError(field, message) {
    var el = ensureFeedbackEl(field);
    el.textContent = message;                 // textContent keeps user text from being parsed as HTML
    el.style.display = 'block';
    field.classList.add('is-invalid');
    field.classList.remove('is-valid');
    field.setAttribute('aria-invalid', 'true');
    var described = (field.getAttribute('aria-describedby') || '').split(' ').filter(Boolean);
    if (described.indexOf(el.id) === -1) { described.push(el.id); field.setAttribute('aria-describedby', described.join(' ')); }
  }

  function clearError(field, markValid) {
    var el = document.getElementById(field.id + '-error');
    if (el) { el.textContent = ''; el.style.display = 'none'; }
    field.classList.remove('is-invalid');
    field.removeAttribute('aria-invalid');
    if (markValid && clean(field.value) !== '') { field.classList.add('is-valid'); } else { field.classList.remove('is-valid'); }
  }

  /** Validate one field. Returns '' when valid, otherwise the message (and shows it). */
  function validateField(field, form, options) {
    options = options || {};
    if (field.disabled || field.closest('[hidden], .d-none')) { clearError(field); return ''; }
    var message = '';
    if (field.type !== 'checkbox' && field.type !== 'radio') { field.value = field.value.replace(/[\u0000-\u001F\u007F]/g, ''); }

    // Layer 1: native HTML5 constraints
    message = nativeMessage(field);

    // Layer 2: JavaScript rules named in data-rules
    if (!message) {
      var names = (field.getAttribute('data-rules') || '').split(/\s+/).filter(Boolean);
      for (var i = 0; i < names.length && !message; i++) {
        if (rules[names[i]]) { message = rules[names[i]](field.value, field, form); }
      }
    }
    // Radio groups: one choice must be selected
    if (!message && field.type === 'radio' && field.required) {
      var group = form.querySelectorAll('input[type="radio"][name="' + field.name + '"]');
      var chosen = Array.prototype.some.call(group, function (r) { return r.checked; });
      if (!chosen) { message = 'Please choose an option.'; }
    }
    if (message) { showError(field, message); } else { clearError(field, options.markValid !== false); }
    return message;
  }

  /* ---------- form wiring ----------------------------------------------------------------- */
  function ensureSummary(form) {
    var summary = form.querySelector('[data-error-summary]');
    if (!summary) {
      summary = document.createElement('div');
      summary.setAttribute('data-error-summary', '');
      summary.className = 'form-error-summary alert d-none mb-3';
      summary.setAttribute('role', 'alert');
      summary.setAttribute('tabindex', '-1');
      form.insertBefore(summary, form.firstChild);
    }
    return summary;
  }

  function showSummary(form, problems) {
    var summary = ensureSummary(form);
    summary.innerHTML = '';
    var title = document.createElement('strong');
    title.textContent = problems.length === 1 ? 'Please fix 1 problem before continuing:' : 'Please fix ' + problems.length + ' problems before continuing:';
    var list = document.createElement('ul');
    list.className = 'mb-0 mt-2';
    problems.forEach(function (p) {
      var li = document.createElement('li');
      var link = document.createElement('a');
      link.href = '#' + p.field.id;
      link.textContent = fieldLabel(p.field) + ': ' + p.message;
      link.addEventListener('click', function (e) { e.preventDefault(); p.field.focus(); });
      li.appendChild(link);
      list.appendChild(li);
    });
    summary.appendChild(title);
    summary.appendChild(list);
    summary.classList.remove('d-none');
    summary.focus();
  }

  function hideSummary(form) {
    var summary = form.querySelector('[data-error-summary]');
    if (summary) { summary.classList.add('d-none'); summary.innerHTML = ''; }
  }

  /**
   * Turn a form into a validated form.
   *   options.onValid(form, values)  : called only when every field passes
   *   options.extraCheck(form)       : optional cross-field check, returns an array of {field, message}
   */
  function attach(form, options) {
    options = options || {};
    if (!form) { return; }
    form.noValidate = true;       // we show our own, friendlier messages (HTML5 attributes still drive the checks)
    var fields = function () { return Array.prototype.slice.call(form.querySelectorAll('input, select, textarea')).filter(function (f) { return f.type !== 'hidden' && f.type !== 'submit' && f.type !== 'button'; }); };

    // Live feedback after the visitor has left the field (or changed a select / radio / checkbox)
    fields().forEach(function (field) {
      var touched = false;
      field.addEventListener('blur', function () { touched = true; validateField(field, form); });
      field.addEventListener('input', function () { if (touched || field.classList.contains('is-invalid')) { validateField(field, form); } });
      field.addEventListener('change', function () { touched = true; validateField(field, form); });
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (form.getAttribute('data-submitting') === 'true') { return; }       // ignore double clicks
      var problems = [];
      fields().forEach(function (field) {
        // radios are validated once per group
        if (field.type === 'radio' && problems.some(function (p) { return p.field.name === field.name; })) { return; }
        var message = validateField(field, form);
        if (message) { problems.push({ field: field, message: message }); }
      });
      if (options.extraCheck) {
        options.extraCheck(form).forEach(function (p) { showError(p.field, p.message); problems.push(p); });
      }
      if (problems.length) {
        showSummary(form, problems);
        problems[0].field.focus();
        return;
      }
      hideSummary(form);
      if (options.onValid) {
        var values = {};
        fields().forEach(function (f) {
          if (f.type === 'radio') { if (f.checked) { values[f.name] = f.value; } }
          else if (f.type === 'checkbox') { values[f.name] = f.checked; }
          else { values[f.name || f.id] = clean(f.value); }
        });
        options.onValid(form, values);
      }
    });
  }

  /* ---------- input helpers (formatting while typing) ------------------------------------- */
  function formatCardNumber(input) {
    input.addEventListener('input', function () {
      var d = digitsOnly(input.value).slice(0, 19);
      var brand = cardBrand(d);
      var groups = brand === 'amex' ? [4, 6, 5] : [4, 4, 4, 4, 3];
      var out = [], pos = 0;
      groups.forEach(function (g) { if (d.length > pos) { out.push(d.substr(pos, g)); pos += g; } });
      input.value = out.join(' ');
      input.setAttribute('data-brand', brand);
      var icon = document.querySelector('[data-card-brand-icon]');
      if (icon) { icon.className = 'bi ' + ({ visa: 'bi-credit-card-2-front-fill', mastercard: 'bi-credit-card-fill', amex: 'bi-credit-card-2-back-fill' }[brand] || 'bi-credit-card') + ' card-brand'; icon.setAttribute('title', brand === 'unknown' ? 'Card' : brand); }
    });
  }
  function formatExpiry(input) {
    input.addEventListener('input', function (e) {
      var d = digitsOnly(input.value).slice(0, 4);
      if (e.inputType === 'deleteContentBackward' && input.value.length === 2) { d = d.slice(0, 1); }
      input.value = d.length > 2 ? d.slice(0, 2) + '/' + d.slice(2) : (d.length === 2 && e.inputType !== 'deleteContentBackward' ? d + '/' : d);
    });
  }

  AAG.validation = {
    rules: rules, validateField: validateField, attach: attach, clean: clean,
    formatCardNumber: formatCardNumber, formatExpiry: formatExpiry, toISODate: toISODate, addDays: addDays,
    showError: showError, clearError: clearError, cardBrand: cardBrand, luhn: luhn
  };
})(window);
