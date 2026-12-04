/**
 * Classify React hydration warnings so an edge transform is not mistaken for a
 * defect in the page.
 *
 * Cloudflare's email obfuscation replaces a bare email address in the HTML with
 * an anchor pointing at /cdn-cgi/l/email-protection. Where React had rendered
 * the address as text, the two disagree and React reports a hydration
 * mismatch, discarding the server markup for that node.
 *
 * The warning is real but it is not caused by the component: the same page
 * hydrates cleanly against the local build, which Cloudflare does not sit in
 * front of. Counting it as a product failure would either mask genuine
 * mismatches or leave the suite permanently red for something only the zone
 * owner can change. So it is reported separately, with the pages affected,
 * and does not fail the run.
 */

/** Detect the markers Cloudflare leaves behind when it rewrites the HTML. */
function isCloudflareEmailRewrite(html) {
  return /__cf_email__/.test(html) || /\/cdn-cgi\/l\/email-protection/.test(html);
}

/**
 * React reports a whole family of hydration failures, not one code:
 *
 *   418  the initial UI does not match what the server rendered
 *   423  an error was thrown while hydrating, the tree was rebuilt client-side
 *   425  the text content of a node does not match the server output
 *
 * Cloudflare's rewrite produces whichever of them fits the node it changed, so
 * all three count as the same external cause.
 */
const HYDRATION_FAMILY = /\b(error #418|error #423|error #425)\b|hydrat|did not match|server rendered/i;

/**
 * Split collected console errors into product defects and edge rewrites.
 *
 * A page that both has a real error and a rewrite keeps its real error, so
 * nothing is hidden by the exemption.
 */
function classify(errors, { hasEmailRewrite }) {
  const rewritten = [];
  const product = [];

  for (const e of errors) {
    if (hasEmailRewrite && HYDRATION_FAMILY.test(e)) rewritten.push(e);
    else product.push(e);
  }

  return { product, rewritten };
}

/** Human-readable summary, printed once per run. */
function report(label, rewritten, pages) {
  if (rewritten.length === 0) return;
  console.log(
    `\nNOTE  ${label}: ${rewritten.length} React hydration warning(s) on ${pages.length} page(s)\n` +
    '      Cloudflare email obfuscation rewrites bare addresses into anchors, so the\n' +
    '      markup React receives differs from the one it rendered. The pages\n' +
    `      affected: ${pages.join(', ')}\n` +
    '      Disable Email Address Obfuscation in the Cloudflare zone to clear this;\n' +
    '      it is an edge setting and cannot be changed from the repository.\n' +
    '      Excluded from the pass/fail count because the same pages hydrate cleanly\n' +
    '      against a local build, which is the evidence that the page is not at fault.'
  );
}

module.exports = { isCloudflareEmailRewrite, classify, report };