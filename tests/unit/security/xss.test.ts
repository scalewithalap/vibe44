import { describe, it, expect } from "vitest";
import { isValidInlineScript } from "@/lib/security/xss";

describe("isValidInlineScript", () => {
  it("should allow safe JavaScript code", () => {
    const safeScripts = [
      "window.dataLayer = window.dataLayer || [];",
      "function gtag(){dataLayer.push(arguments);}",
      "gtag('js', new Date());",
      "gtag('config', 'G-123456', { 'send_page_view': false });",
      "console.log('hello world');",
      "const x = 10; if (x < 20) { console.log(x); }",
    ];

    safeScripts.forEach((script) => {
      expect(isValidInlineScript(script)).toBe(true);
    });
  });

  it("should reject scripts containing </script> tag", () => {
    const maliciousScripts = [
      "</script><script>alert('xss')</script>",
      "const x = 1; </SCRIPT>",
      "// </script>",
      "/* </script> */",
    ];

    maliciousScripts.forEach((script) => {
      expect(isValidInlineScript(script)).toBe(false);
    });
  });

  it("should reject scripts containing common HTML tags", () => {
    const maliciousScripts = [
      "<img src=x onerror=alert(1)>",
      "<svg/onload=alert(1)>",
      "<iframe src='javascript:alert(1)'>",
      "</div><script>",
      "<a href='javascript:alert(1)'>click me</a>",
    ];

    maliciousScripts.forEach((script) => {
      expect(isValidInlineScript(script)).toBe(false);
    });
  });

  it("should reject scripts containing HTML comments", () => {
    const maliciousScripts = [
      "<!-- some comment --> alert(1);",
      "alert(1); <!--",
      "--> alert(1);",
    ];

    maliciousScripts.forEach((script) => {
      expect(isValidInlineScript(script)).toBe(false);
    });
  });

  it("should reject empty or whitespace-only scripts", () => {
    expect(isValidInlineScript("")).toBe(false);
    expect(isValidInlineScript("   ")).toBe(false);
    // @ts-expect-error — testing null/undefined
    expect(isValidInlineScript(null)).toBe(false);
    // @ts-expect-error — testing null/undefined
    expect(isValidInlineScript(undefined)).toBe(false);
  });
});
