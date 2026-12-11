/**
 * Albacross first-party loader.
 */
(function (window, document) {
    'use strict';

    var TRACKER_SRC = 'https://serve.albacross.com/track.js';
    var SOURCE_NAME = 'WordPress-Plugin';
    var LOADER_NAME = 'albacross-loader';

    /* Attributes a delay-JavaScript engine may move the real src into. */
    var SRC_ATTRIBUTES = ['src', 'data-rocket-src', 'data-src'];

    /* Opt-out markers understood by the common optimizers, copied onto the
     * injected tracker so it is not delayed, deferred or combined either. */
    var OPT_OUT_ATTRIBUTES = [
        ['data-cfasync', 'false'],
        ['data-nowprocket', '1'],
        ['data-no-optimize', '1'],
        ['data-noptimize', '1'],
        ['data-no-defer', '1'],
        ['data-jetpack-boost', 'ignore'],
        ['data-pagespeed-no-defer', '1']
    ];

    /**
     * Log a message without ever throwing.
     *
     * @param {string} message Message to log.
     */
    function warn(message) {
        if (window.console && typeof window.console.warn === 'function') {
            window.console.warn('Albacross: ' + message);
        }
    }

    /**
     * Apply the same rules as albacross_sanitize_client_id() in PHP.
     *
     * @param {*} value Raw value.
     * @return {string} Sanitized Client ID, possibly empty.
     */
    function sanitizeClientId(value) {
        if (typeof value !== 'string' && typeof value !== 'number') {
            return '';
        }

        return String(value).replace(/[^A-Za-z0-9_-]/g, '').substring(0, 64);
    }

    /**
     * Read an attribute without throwing on non-elements.
     *
     * @param {Element} tag  Element to read from.
     * @param {string}  name Attribute name.
     * @return {string} Attribute value, or an empty string.
     */
    function attr(tag, name) {
        if (!tag || typeof tag.getAttribute !== 'function') {
            return '';
        }

        return tag.getAttribute(name) || '';
    }

    /**
     * Read a query argument out of a URL.
     *
     * Hand-parsed rather than using URL and URLSearchParams, which are not
     * available in every browser this plugin still supports.
     *
     * @param {string} url  URL to read.
     * @param {string} name Argument name.
     * @return {string} Decoded value, or an empty string.
     */
    function queryArg(url, name) {
        if (!url) {
            return '';
        }

        var match = new RegExp('[?&]' + name + '=([^&#]*)').exec(url);

        if (!match) {
            return '';
        }

        try {
            return decodeURIComponent(match[1].replace(/\+/g, ' '));
        } catch (e) {
            return match[1];
        }
    }

    /**
     * Collect the elements that may be this loader's own script tag, in
     * descending order of confidence.
     *
     * @return {Element[]} Candidate elements, without duplicates.
     */
    function candidateTags() {
        var selector = [];
        var candidates = [];
        var found;
        var i;

        for (i = 0; i < SRC_ATTRIBUTES.length; i++) {
            selector.push('script[' + SRC_ATTRIBUTES[i] + '*="' + LOADER_NAME + '"]');
        }

        found = [
            document.currentScript,
            document.getElementById('albacross-tracker-js'),
            document.querySelector('[data-albacross-client-id]'),
            document.querySelector(selector.join(','))
        ];

        for (i = 0; i < found.length; i++) {
            if (found[i] && -1 === indexOf(candidates, found[i])) {
                candidates.push(found[i]);
            }
        }

        return candidates;
    }

    /**
     * Array.prototype.indexOf for the elements collected above.
     *
     * @param {Array} list  List to search.
     * @param {*}     value Value to look for.
     * @return {number} Index, or -1.
     */
    function indexOf(list, value) {
        for (var i = 0; i < list.length; i++) {
            if (list[i] === value) {
                return i;
            }
        }

        return -1;
    }

    /**
     * Read a query argument from whichever src attribute survived.
     *
     * @param {Element} tag  Candidate script tag.
     * @param {string}  name Argument name.
     * @return {string} Value, or an empty string.
     */
    function queryArgFromTag(tag, name) {
        for (var i = 0; i < SRC_ATTRIBUTES.length; i++) {
            var value = queryArg(attr(tag, SRC_ATTRIBUTES[i]), name);

            if (value) {
                return value;
            }
        }

        return '';
    }

    /**
     * Resolve the Client ID from the first channel that survived.
     *
     * @param {Element[]} tags Candidate script tags.
     * @return {string} Sanitized Client ID, or an empty string.
     */
    function resolveClientId(tags) {
        var clientId = sanitizeClientId(window._nQc);
        var i;

        if (clientId) {
            return clientId;
        }

        for (i = 0; i < tags.length; i++) {
            clientId = sanitizeClientId(attr(tags[i], 'data-albacross-client-id'));

            if (clientId) {
                return clientId;
            }
        }

        for (i = 0; i < tags.length; i++) {
            clientId = sanitizeClientId(queryArgFromTag(tags[i], 'client_id'));

            if (clientId) {
                return clientId;
            }
        }

        return '';
    }

    /**
     * Resolve the plugin version. Informational only, so failure is fine.
     *
     * @param {Element[]} tags Candidate script tags.
     * @return {string} Version string, or an empty string.
     */
    function resolveVersion(tags) {
        var version = typeof window._nQsv === 'string' ? window._nQsv : '';
        var i;

        for (i = 0; !version && i < tags.length; i++) {
            version = attr(tags[i], 'data-albacross-version') ||
                queryArgFromTag(tags[i], 'plugin_version');
        }

        return version;
    }

    /**
     * Whether the tracker is already present in the document.
     *
     * Covers the inline snippet used before 1.6.0, a tag added through a tag
     * manager, and a second copy of this loader.
     *
     * @return {boolean} True when track.js is already on the page.
     */
    function trackerPresent() {
        /* track.js sets this itself once it has initialized. */
        if (window._nQ_scriptLoaded) {
            return true;
        }

        var scripts = document.getElementsByTagName('script');

        for (var i = 0; i < scripts.length; i++) {
            for (var j = 0; j < SRC_ATTRIBUTES.length; j++) {
                if (-1 !== attr(scripts[i], SRC_ATTRIBUTES[j]).indexOf('serve.albacross.com/track.js')) {
                    return true;
                }
            }
        }

        return false;
    }

    /* Guard against this file executing more than once.
     *
     * The flag has a name of its own on purpose. window._nQ_scriptLoaded
     * belongs to track.js, which uses it as its re-entry guard: track.js only
     * sets its cookies and starts sending events when _nQc is set and
     * _nQ_scriptLoaded is not. Setting it here would leave track.js loaded but
     * inert, which is what 1.6.2 did. This file must only ever read it. */
    if (window._nQ_wpLoaderRan) {
        return;
    }

    window._nQ_wpLoaderRan = true;

    var tags = candidateTags();
    var clientId = resolveClientId(tags);

    if (!clientId) {
        warn(
            'no Client ID found. The tracking script was not loaded. Check that ' +
            'the Client ID is saved in the plugin settings, and that your ' +
            'optimization plugin or CDN is not stripping inline scripts, data ' +
            'attributes and query strings from ' + LOADER_NAME + '.js.'
        );

        return;
    }

    window._nQc = clientId;
    window._nQs = SOURCE_NAME;
    window._nQsv = resolveVersion(tags);

    if (trackerPresent()) {
        return;
    }

    var tracker = document.createElement('script');

    tracker.async = true;
    tracker.src = TRACKER_SRC;

    for (var i = 0; i < OPT_OUT_ATTRIBUTES.length; i++) {
        tracker.setAttribute(OPT_OUT_ATTRIBUTES[i][0], OPT_OUT_ATTRIBUTES[i][1]);
    }

    /* Carry the page's Content Security Policy nonce over, when there is one. */
    for (var n = 0; n < tags.length; n++) {
        var nonce = tags[n].nonce || attr(tags[n], 'nonce');

        if (nonce) {
            tracker.setAttribute('nonce', nonce);
            tracker.nonce = nonce;
            break;
        }
    }

    tracker.onerror = function () {
        warn(
            'could not load ' + TRACKER_SRC + '. This is usually a consent tool ' +
            'that has not granted permission yet, a Content Security Policy, or ' +
            'a tracking blocker in the visitor\'s browser.'
        );
    };

    (document.head || document.documentElement).appendChild(tracker);
}(window, document));
