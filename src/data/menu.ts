export type Dish = { name: string; note: string };
export const menus: Record<"low" | "high", { title: string; why: string; plate: string; alt: string; dishes: Dish[] }> = {
  low: { title: "Low-tide supper", why: "With the water out, we pick what the rocks and sand give us.", plate: "/table/low.webp", alt: "A dark blue bowl of open mussels with sprigs of samphire, seen from above, with bread and cut lemons on a wooden table", dishes: [
    { name: "Mussels from the south rocks", note: "Cider, samphire, brown bread to finish the bowl" },
    { name: "Seaweed broth", note: "Wrack, spring onion, a soft egg" },
    { name: "Beach greens", note: "Sea beet and purslane, warm butter, lemon" },
    { name: "Burnt honey custard", note: "Honey from the hives behind the lighthouse" },
  ] },
  high: { title: "High-tide supper", why: "When the road is covered, the boat goes out instead.", plate: "/table/high.webp", alt: "Two whole mackerel on a cream enamel plate with small potatoes, samphire and half a lemon, seen from above on a wooden table", dishes: [
    { name: "Two grilled mackerel", note: "Off the boat today, new potatoes, samphire" },
    { name: "Crab on toast", note: "Brown meat under, white meat over" },
    { name: "Potatoes cooked in seawater", note: "Salt crust, cold butter" },
    { name: "Gooseberry and elderflower tart", note: "Thick cream from the mainland" },
  ] },
};
