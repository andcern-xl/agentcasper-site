// The maths of the investor sheet: same inputs, same rounding, same order. No numbers live here, they come from the database.
(function (root) {
  function r2(n) { return Math.sign(n) * Math.round(Math.abs(n) * 100 + 1e-7) / 100; }

  // One case, four 3-month periods: what each month earns and costs.
  function periods(plan, c) {
    return plan.ticketPrice.map(function (price, i) {
      var people = c.bonfires[i] * plan.spots * c.sold[i];
      var tickets = people * price;
      var bar = people * c.drinks[i] * plan.drinkPrice;
      var drinks = people * c.beer[i] + bar * (plan.drinkCost + plan.venueBarShare);
      var venue = c.bonfires[i] * (plan.venue + plan.other);
      var djs = c.bonfires[i] * c.djPay[i] * plan.djs;
      var perHead = price + c.drinks[i] * plan.drinkPrice * (1 - plan.drinkCost - plan.venueBarShare) - c.beer[i];
      return {
        price: price, bonfires: c.bonfires[i], tickets: tickets, bar: bar, drinks: drinks, venue: venue, djs: djs,
        profit: tickets + bar - drinks - venue - djs,
        sold: plan.spots * c.sold[i],
        merch: people * (plan.teeShare || 0) * (plan.teeProfit || 0),
        toCover: perHead > 0 ? Math.ceil((plan.venue + plan.other + c.djPay[i] * plan.djs) / perHead - 1e-9) : null
      };
    });
  }

  // Monthly profits in, what one investor is paid each month out. A loss pays nothing and is not carried over.
  // With a buffer in their terms, that much profit stays in the business before anything is shared.
  function payback(profits, t) {
    var total = 0, after = 0, held = 0, out = [];
    profits.forEach(function (p) {
      var gain = Math.max(0, p), pay = 0, keep = Math.min(gain, (t.buffer || 0) - held);
      held += keep; gain -= keep;
      if (total < t.amount) pay = Math.min(r2(t.amount - total), r2(gain * t.until));
      else if (after < t.afterMonths) { pay = r2(gain * t.after); after++; }
      total = r2(total + pay);
      out.push({ paid: pay, total: total });
    });
    return out;
  }

  // Months 13 and later stay at the last period's profit.
  function months(ps, n) {
    var out = [];
    for (var m = 0; m < n; m++) out.push(ps[Math.min(ps.length - 1, Math.floor(m / 3))].profit);
    return out;
  }

  function breakEven(rows, amount) {
    for (var i = 0; i < rows.length; i++) if (rows[i].total >= amount) return i + 1;
    return null;
  }

  function resultProfit(r) { return r2(r.ticket_sales + r.bar_sales - r.drinks_cost - r.venue_cost - r.dj_cost - r.other_cost); }

  root.InvestorCalc = { r2: r2, periods: periods, payback: payback, months: months, breakEven: breakEven, resultProfit: resultProfit };
})(typeof window === "undefined" ? globalThis : window);
