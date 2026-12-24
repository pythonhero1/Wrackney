export type Dish = { name: string; note: string };
export const menus: Record<"low" | "high", { title: string; why: string; dishes: Dish[] }> = {
  low: { title: "Low-tide supper", why: "With the water out, we pick what the rocks and sand give us.", dishes: [
    { name: "Mussels from the south rocks", note: "Cider, samphire, brown bread to finish the bowl" },
    { name: "Seaweed broth", note: "Wrack, spring onion, a soft egg" },
    { name: "Beach greens", note: "Sea beet and purslane, warm butter, lemon" },
    { name: "Burnt honey custard", note: "Honey from the hives behind the lighthouse" },
  ] },
  high: { title: "High-tide supper", why: "When the road is covered, the boat goes out instead.", dishes: [
    { name: "Two grilled mackerel", note: "Off the boat today, new potatoes, samphire" },
    { name: "Crab on toast", note: "Brown meat under, white meat over" },
    { name: "Potatoes cooked in seawater", note: "Salt crust, cold butter" },
    { name: "Gooseberry and elderflower tart", note: "Thick cream from the mainland" },
  ] },
};
