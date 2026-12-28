import prices from './prices.js';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/android") {
      return Response.redirect(
        "https://play.google.com/store/apps/details?id=com.martinfabian.micro_macro_tracker",
        302
      );
    }
    if (url.pathname === "/ios") {
      return Response.redirect("https://apps.apple.com/app/id6762547442", 302);
    }
    if (url.pathname === "/prices") {
      // Store prices for the visitor's country (?country=XX to look at another).
      const country = (url.searchParams.get("country") ?? request.cf?.country ?? "").toUpperCase();
      const p = Object.hasOwn(prices, country) ? prices[country] : null;
      return Response.json(p && { country, ...p }, { status: p ? 200 : 404, headers: { "Cache-Control": "private, max-age=600" } });
    }
    return env.ASSETS.fetch(request);
  },
};
