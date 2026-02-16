/**
 * =============================================================================
 * MIXPANEL ANALYTICS ADAPTER
 * =============================================================================
 *
 * Mixpanel product analytics integration via CDN.
 * Script: https://cdn.mxpnl.com/libs/mixpanel-2-latest.min.js
 * Env: NEXT_PUBLIC_MIXPANEL_TOKEN
 *
 * @see https://docs.mixpanel.com/docs/tracking-methods/sdks/javascript
 * @module lib/analytics/providers/mixpanel
 */

import type {
  AnalyticsAdapter,
  AnalyticsScriptConfig,
  EventParams,
} from "../types";

/**
 * MixpanelAdapter class.
 */
export class MixpanelAdapter implements AnalyticsAdapter {
  readonly name = "mixpanel" as const;

  private readonly token: string;

  constructor() {
    this.token = process.env.NEXT_PUBLIC_MIXPANEL_TOKEN ?? "";
  }

  getScriptProps(): AnalyticsScriptConfig | null {
    if (!this.token) return null;

    return {
      src: "https://cdn.mxpnl.com/libs/mixpanel-2-latest.min.js",
      strategy: "afterInteractive",
      inlineScript: [
        "(function(f,b){if(!b.__SV){var e,g,i,h;",
        "window.mixpanel=b;b._i=[];b.init=function(e,f,c){",
        'function g(a,d){var b=d.split(".");2==b.length&&(a=a[b[0]],d=b[1]);',
        "a[d]=function(){a.push([d].concat(Array.prototype.slice.call(arguments,0)))}}",
        'var a=b;"undefined"!==typeof c?a=b[c]=[]:c="mixpanel";',
        'a.people=a.people||[];a.toString=function(a){var d="mixpanel";',
        '"mixpanel"!==c&&(d+="."+c);a||(d+=" (stub)");return d};',
        'a.people.toString=function(){return a.toString(1)+".people (stub)"};',
        'i="disable time_event track track_pageview track_links track_forms track_with_groups add_group set_group remove_group register register_once alias unregister identify name_tag set_config reset opt_in_tracking opt_out_tracking has_opted_in_tracking has_opted_out_tracking clear_opt_in_out_tracking start_batch_senders people.set people.set_once people.unset people.increment people.append people.union people.track_charge people.clear_charges people.delete_user people.remove".split(" ");',
        "for(h=0;h<i.length;h++)g(a,i[h]);",
        "b._i.push([e,f,c])};b.__SV=1.2;",
        "}})(document,window.mixpanel||[]);",
        `mixpanel.init('${this.token}',{track_pageview:false,persistence:'localStorage'});`,
      ].join(""),
    };
  }

  trackEvent(name: string, params?: EventParams): void {
    if (typeof window === "undefined" || !window.mixpanel) return;
    window.mixpanel.track(name, params);
  }

  trackPageView(url: string): void {
    if (typeof window === "undefined" || !window.mixpanel) return;
    window.mixpanel.track("$mp_web_page_view", { current_url: url });
  }

  identify(
    userId: string,
    traits?: Record<string, string | number | boolean>,
  ): void {
    if (typeof window === "undefined" || !window.mixpanel) return;
    window.mixpanel.identify(userId);
    if (traits) {
      window.mixpanel.people.set(traits);
    }
  }

  reset(): void {
    if (typeof window === "undefined" || !window.mixpanel) return;
    window.mixpanel.reset();
  }
}
