import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  // Allow access to remote image placeholder.
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**', // This allows any path under the hostname
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'images.pexels.com',
        port: '',
        pathname: '/**',
      },
    ],
  },
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },
  onDemandEntries: {
    maxInactiveAge: 60 * 60 * 1000,
    pagesBufferLength: 20,
  },
  output: 'standalone',
  webpack: (config, {dev, isServer, webpack}) => {
    // HMR is disabled in AI Studio via DISABLE_HMR env var.
    // Do not modify—file watching is disabled to prevent flickering during agent edits.
    if (dev && process.env.DISABLE_HMR === 'true') {
      config.watchOptions = {
        ignored: /.*/,
      };
    }

    if (!isServer) {
      if (dev && config.output) {
        config.output.chunkLoadTimeout = 30000;
      }

      class RetryChunkLoadRuntimeModule extends webpack.RuntimeModule {
        constructor() {
          super('retry chunk load', webpack.RuntimeModule.STAGE_TRIGGER);
        }

        generate() {
          return webpack.Template.asString([
            '(() => {',
            '  if (typeof window === "undefined" || typeof __webpack_require__.l !== "function") return;',
            '  if (__webpack_require__.l.__lingobridgeRetryWrapped) return;',
            '  var originalLoadScript = __webpack_require__.l;',
            '  var maxRetries = 5;',
            '  var retryDelays = [250, 600, 1200, 2000, 3000];',
            '  if (typeof document !== "undefined" && !window.__lingobridgeScriptErrHook) {',
            '    window.__lingobridgeScriptErrHook = true;',
            '    window.addEventListener("error", function(ev) {',
            '      var t = ev && ev.target;',
            '      if (t && t.tagName === "SCRIPT" && t.src && t.src.indexOf("/_next/static/") !== -1) {',
            '        t.setAttribute("data-wp-chunk-failed", "1");',
            '      }',
            '    }, true);',
            '  }',
            '  var didSsrScriptAlreadyFail = function(scriptEl) {',
            '    if (!scriptEl || scriptEl.hasAttribute("data-webpack")) return false;',
            '    if (typeof window.performance === "undefined" || typeof window.performance.getEntriesByType !== "function") return false;',
            '    var targetSrc = scriptEl.src || "";',
            '    if (!targetSrc) return false;',
            '    var entries = window.performance.getEntriesByType("resource");',
            '    for (var j = entries.length - 1; j >= 0; j--) {',
            '      var entry = entries[j];',
            '      if (entry && entry.name === targetSrc && entry.responseEnd > 0) {',
            '        if (typeof entry.responseStatus === "number" && (entry.responseStatus >= 400 || (entry.responseStatus === 0 && entry.encodedBodySize === 0 && entry.decodedBodySize === 0))) {',
            '          return true;',
            '        }',
            '        return false;',
            '      }',
            '    }',
            '    return false;',
            '  };',
            '  var removeFailedMatchingScript = function(url, key) {',
            '    if (typeof document === "undefined") return;',
            '    var scripts = document.getElementsByTagName("script");',
            '    for (var i = scripts.length - 1; i >= 0; i--) {',
            '      var s = scripts[i];',
            '      var sSrc = s.getAttribute("src") || "";',
            '      var sKey = s.getAttribute("data-webpack") || "";',
            '      var matches = sSrc === url || (s.src && s.src.indexOf(url) !== -1) || (key !== undefined && sKey === "_N_E:" + key);',
            '      if (matches && (s.getAttribute("data-wp-chunk-failed") === "1" || didSsrScriptAlreadyFail(s))) {',
            '        if (s.parentNode) s.parentNode.removeChild(s);',
            '      }',
            '    }',
            '  };',
            '  var wrappedLoadScript = function(url, done, key, chunkId) {',
            '    var attempt = 0;',
            '    removeFailedMatchingScript(url, key);',
            '    var attemptLoad = function(targetUrl) {',
            '      originalLoadScript(targetUrl, function(event) {',
            '        var failed = !event || event.type !== "load";',
            '        if (failed && attempt < maxRetries) {',
            '          var delay = retryDelays[attempt] || 2000;',
            '          attempt += 1;',
            '          var sep = url.indexOf("?") === -1 ? "?" : "&";',
            '          var retryUrl = url + sep + "_retry=" + attempt + "_" + Date.now();',
            '          setTimeout(function() {',
            '            removeFailedMatchingScript(url, key);',
            '            attemptLoad(retryUrl);',
            '          }, delay);',
            '          return;',
            '        }',
            '        if (typeof done === "function") done(event);',
            '      }, key, chunkId);',
            '    };',
            '    attemptLoad(url);',
            '  };',
            '  wrappedLoadScript.__lingobridgeRetryWrapped = true;',
            '  __webpack_require__.l = wrappedLoadScript;',
            '})();',
          ]);
        }
      }

      config.plugins = config.plugins || [];
      config.plugins.push({
        apply(compiler: any) {
          compiler.hooks.thisCompilation.tap('RetryChunkLoadPlugin', (compilation: any) => {
            const attachedChunks = new WeakSet();
            compilation.hooks.runtimeRequirementInTree
              .for(webpack.RuntimeGlobals.loadScript)
              .tap('RetryChunkLoadPlugin', (chunk: any) => {
                if (attachedChunks.has(chunk)) return;
                attachedChunks.add(chunk);
                compilation.addRuntimeModule(chunk, new RetryChunkLoadRuntimeModule());
              });
          });
        },
      });
    }

    return config;
  },
};

export default nextConfig;
